package com.example.inventoryservice.service;

import com.example.inventoryservice.client.ProductClient;
import com.example.inventoryservice.dto.*;
import com.example.inventoryservice.entity.*;
import com.example.inventoryservice.repository.*;
import com.example.inventoryservice.exception.ResourceNotFoundException;
import jakarta.validation.Validator;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class InventoryService {
    private final InventoryItemRepository items;
    private final InventoryReservationRepository reservations;
    private final InventoryReservationItemRepository reservationItems;
    private final StockMovementRepository movements;
    private final ProductClient productClient;
    private final Validator validator;
    private final org.springframework.context.ApplicationEventPublisher events;

    public InventoryService(InventoryItemRepository items, InventoryReservationRepository reservations,
            InventoryReservationItemRepository reservationItems, StockMovementRepository movements,
            ProductClient productClient, Validator validator, org.springframework.context.ApplicationEventPublisher events) {
        this.items = items;
        this.reservations = reservations;
        this.reservationItems = reservationItems;
        this.movements = movements;
        this.productClient = productClient;
        this.validator = validator;
        this.events = events;
    }

    public List<InventoryResponse> getAll() {
        return items.findAll().stream().map(this::response).toList();
    }
    public InventoryResponse getById(Long id) { return response(find(id)); }
    public boolean hasProductReferences(Long productId) { return items.findByProductId(productId).isPresent(); }
    @Transactional
    public List<InventoryResponse> importProducts() {
        for (var product : productClient.getAll()) {
            if (product.id() == null || product.quantity() == null || product.quantity() < 0)
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Dữ liệu tồn cũ không hợp lệ");
            if (items.findByProductId(product.id()).isPresent()) continue;
            InventoryItem item = new InventoryItem();
            item.setProductId(product.id()); item.setOnHand(product.quantity());
            items.saveAndFlush(item);
            if (product.quantity() > 0) movement(item, "INITIAL", product.quantity());
        }
        return getAll();
    }
    public InventoryResponse getByProductId(Long productId) {
        return response(items.findByProductId(productId).orElseThrow(() ->
                new ResourceNotFoundException("Sản phẩm chưa có dữ liệu kho: " + productId)));
    }
    private InventoryItem find(Long id) {
        return items.findById(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy kho: " + id));
    }
    private InventoryItem lock(Long id) {
        return items.findByIdForUpdate(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy kho: " + id));
    }

    @Transactional
    public InventoryResponse create(InventoryRequest request) {
        productClient.getById(request.productId());
        if (items.findByProductId(request.productId()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Sản phẩm đã có dữ liệu kho");
        }
        InventoryItem item = new InventoryItem();
        item.setProductId(request.productId());
        item.setOnHand(request.onHand());
        items.saveAndFlush(item);
        if (request.onHand() > 0) movement(item, "INITIAL", request.onHand());
        return response(item);
    }

    @Transactional
    public InventoryResponse update(Long id, InventoryUpdateRequest request) {
        InventoryItem item = lock(id);
        if (request.onHand() < item.getReserved()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Tồn thực tế không được nhỏ hơn số đang giữ");
        }
        int delta = request.onHand() - item.getOnHand();
        item.setOnHand(request.onHand());
        if (delta != 0) movement(item, delta > 0 ? "ADJUST_IN" : "ADJUST_OUT", Math.abs(delta));
        return response(item);
    }

    @Transactional
    public InventoryResponse receive(Long id, StockReceiptRequest request) {
        InventoryItem item = lock(id);
        if (request.requestId() != null) {
            var previous = movements.findByRequestId(request.requestId());
            if (previous.isPresent()) {
                if (!id.equals(previous.get().getInventoryItem().getId()) || !request.quantity().equals(previous.get().getQuantity()))
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Mã nhập hàng đã dùng với dữ liệu khác");
                return response(item);
            }
        }
        productClient.getById(item.getProductId());
        try {
            item.setOnHand(Math.addExact(item.getOnHand(), request.quantity()));
        } catch (ArithmeticException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số lượng vượt giới hạn");
        }
        StockMovement receipt = movement(item, "RECEIPT", request.quantity());
        String requestId = request.requestId() == null ? UUID.randomUUID().toString() : request.requestId();
        receipt.setRequestId(requestId);
        events.publishEvent(new StockReceiptEvent(requestId, receipt.getId(), item.getProductId(),
                request.quantity(), item.getOnHand(), receipt.getCreatedAt().toString()));
        return response(item);
    }

    @Transactional
    public void delete(Long id) {
        InventoryItem item = lock(id);
        if (item.getOnHand() != 0 || item.getReserved() != 0
                || movements.existsByInventoryItemId(id) || reservationItems.existsByInventoryItemId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Chỉ xóa dòng kho rỗng, chưa có lịch sử nhập hoặc giữ hàng");
        }
        items.delete(item);
    }

    public List<StockMovementResponse> getMovements(Long id) {
        find(id);
        return movements.findByInventoryItemIdOrderByCreatedAtDescIdDesc(id).stream()
                .map(m -> new StockMovementResponse(m.getId(), id, m.getMovementType(),
                        m.getQuantity(), m.getCreatedAt())).toList();
    }

    private StockMovement movement(InventoryItem item, String type, int quantity) {
        StockMovement movement = new StockMovement();
        movement.setInventoryItem(item);
        movement.setMovementType(type);
        movement.setQuantity(quantity);
        movement.setCreatedAt(LocalDateTime.now());
        return movements.save(movement);
    }

    // Khóa theo thứ tự productId và kiểm tra đủ tất cả dòng trước khi tăng reserved.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public StockReserveResult reserve(StockReserveRequest request) {
        if (request == null || !validator.validate(request).isEmpty()) {
            throw new AmqpRejectAndDontRequeueException("Yêu cầu giữ hàng không hợp lệ");
        }
        var previous = reservations.findByOrderId(request.orderId());
        if (previous.isPresent()) return result(previous.get());

        SortedMap<Long, Integer> quantities = new TreeMap<>();
        try {
            for (StockItem line : request.items()) {
                quantities.merge(line.productId(), line.quantity(), Math::addExact);
            }
        } catch (ArithmeticException ex) {
            throw new AmqpRejectAndDontRequeueException("Tổng số lượng vượt giới hạn", ex);
        }
        Map<Long, InventoryItem> locked = new LinkedHashMap<>();
        String reason = null;
        for (var line : quantities.entrySet()) {
            var item = items.findByProductIdForUpdate(line.getKey());
            if (item.isEmpty()) {
                reason = "Sản phẩm #" + line.getKey() + " chưa có tồn kho";
                break;
            }
            locked.put(line.getKey(), item.get());
            if (item.get().getOnHand() - item.get().getReserved() < line.getValue()) {
                reason = "Sản phẩm #" + line.getKey() + " không đủ tồn kho";
                break;
            }
        }
        // Consumer khác có thể đã xử lý trong lúc chờ khóa tồn kho.
        previous = reservations.findByOrderId(request.orderId());
        if (previous.isPresent()) return result(previous.get());

        InventoryReservation reservation = new InventoryReservation();
        reservation.setOrderId(request.orderId());
        reservation.setEventId(request.eventId());
        reservation.setCreatedAt(LocalDateTime.now());
        reservation.setStatus(reason == null ? "RESERVED" : "REJECTED");
        reservation.setReason(reason);
        reservations.saveAndFlush(reservation);

        if (reason == null) {
            for (var line : quantities.entrySet()) {
                InventoryItem item = locked.get(line.getKey());
                item.setReserved(item.getReserved() + line.getValue());
                InventoryReservationItem detail = new InventoryReservationItem();
                detail.setReservation(reservation);
                detail.setInventoryItem(item);
                detail.setQuantity(line.getValue());
                reservationItems.save(detail);
            }
        }
        return result(reservation);
    }

    private StockReserveResult result(InventoryReservation reservation) {
        return new StockReserveResult(reservation.getEventId(), reservation.getOrderId(),
                "REJECTED".equals(reservation.getStatus()) ? "REJECTED" : "RESERVED", reservation.getReason());
    }

    @Transactional
    public StockActionResult processAction(StockActionRequest request) {
        if (request == null || !validator.validate(request).isEmpty())
            throw new AmqpRejectAndDontRequeueException("Thao tác xử lý kho không hợp lệ");
        var reservation = reservations.findByOrderIdForUpdate(request.orderId()).orElseThrow(() ->
                new AmqpRejectAndDontRequeueException("Không có phiếu giữ hàng cho đơn"));
        if (!request.reservationEventId().equals(reservation.getEventId()))
            throw new AmqpRejectAndDontRequeueException("Thao tác không khớp phiếu giữ hàng");
        if (request.eventId().equals(reservation.getActionEventId())) {
            if (!request.action().equals(reservation.getActionType()))
                throw new AmqpRejectAndDontRequeueException("Mã thao tác đã được dùng cho yêu cầu khác");
            return new StockActionResult(request.eventId(), request.orderId(), request.action(), reservation.getStatus(), null);
        }
        if (!"RESERVED".equals(reservation.getStatus()))
            return new StockActionResult(request.eventId(), request.orderId(), request.action(), "REJECTED", "Phiếu giữ hàng đã kết thúc");
        var details = reservationItems.findReservationItems(reservation.getId());
        var locked = new LinkedHashMap<Long, InventoryItem>();
        for (var detail : details) {
            InventoryItem item = lock(detail.getInventoryItem().getId());
            if (item.getReserved() < detail.getQuantity() || item.getOnHand() < detail.getQuantity())
                throw new IllegalStateException("Dữ liệu giữ hàng không nhất quán");
            locked.put(item.getId(), item);
        }
        for (var detail : details) {
            var item = locked.get(detail.getInventoryItem().getId());
            item.setReserved(item.getReserved() - detail.getQuantity());
            if ("COMMIT".equals(request.action())) {
                item.setOnHand(item.getOnHand() - detail.getQuantity());
                movement(item, "SALE", detail.getQuantity());
            } else {
                movement(item, "RELEASE", detail.getQuantity());
            }
        }
        String status = "COMMIT".equals(request.action()) ? "COMMITTED" : "RELEASED";
        reservation.setStatus(status);
        reservation.setActionEventId(request.eventId());
        reservation.setActionType(request.action());
        reservations.save(reservation);
        return new StockActionResult(request.eventId(), request.orderId(), request.action(), status, null);
    }
    private InventoryResponse response(InventoryItem item) {
        return new InventoryResponse(item.getId(), item.getProductId(), item.getOnHand(),
                item.getReserved(), item.getOnHand() - item.getReserved());
    }
}

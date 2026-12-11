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

    public InventoryService(InventoryItemRepository items, InventoryReservationRepository reservations,
            InventoryReservationItemRepository reservationItems, StockMovementRepository movements,
            ProductClient productClient, Validator validator) {
        this.items = items;
        this.reservations = reservations;
        this.reservationItems = reservationItems;
        this.movements = movements;
        this.productClient = productClient;
        this.validator = validator;
    }

    public List<InventoryResponse> getAll() {
        return items.findAll().stream().map(this::response).toList();
    }
    public InventoryResponse getById(Long id) { return response(find(id)); }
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
        productClient.getById(item.getProductId());
        try {
            item.setOnHand(Math.addExact(item.getOnHand(), request.quantity()));
        } catch (ArithmeticException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số lượng vượt giới hạn");
        }
        movement(item, "RECEIPT", request.quantity());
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

    private void movement(InventoryItem item, String type, int quantity) {
        StockMovement movement = new StockMovement();
        movement.setInventoryItem(item);
        movement.setMovementType(type);
        movement.setQuantity(quantity);
        movement.setCreatedAt(LocalDateTime.now());
        movements.save(movement);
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
                reservation.getStatus(), reservation.getReason());
    }
    private InventoryResponse response(InventoryItem item) {
        return new InventoryResponse(item.getId(), item.getProductId(), item.getOnHand(),
                item.getReserved(), item.getOnHand() - item.getReserved());
    }
}

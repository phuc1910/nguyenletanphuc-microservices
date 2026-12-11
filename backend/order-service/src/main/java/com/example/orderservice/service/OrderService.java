package com.example.orderservice.service;

import com.example.orderservice.client.ProductClient;
import com.example.orderservice.dto.*;
import com.example.orderservice.entity.*;
import com.example.orderservice.repository.*;
import com.example.orderservice.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import java.util.UUID;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderService {
    private final OrderRepository repository;
    private final OrderItemRepository orderItemRepository;
    private final ProductClient productClient;
    private final ApplicationEventPublisher events;

    public OrderService(OrderRepository repository,
                        OrderItemRepository orderItemRepository,
                        ProductClient productClient, ApplicationEventPublisher events) {
        this.repository = repository;
        this.orderItemRepository = orderItemRepository;
        this.productClient = productClient;
        this.events = events;
    }

    public ProductResponse getProduct(Long productId) {
        return productClient.getById(productId);
    }

    public Order getById(Long id) {
        return repository.findById(id).orElseThrow(() ->
                new ResourceNotFoundException("Không tìm thấy đơn hàng: " + id));
    }

    public List<OrderResponse> getAll() {
        return repository.findAll().stream().map(this::toResponse).toList();
    }

    public OrderResponse getResponse(Long id) {
        return toResponse(getById(id));
    }

    @Transactional
    public OrderResponse createOrder(OrderRequest request) {
        BigDecimal totalAmount = BigDecimal.ZERO;
        Order order = new Order();
        order.setCustomerId(1L);
        order.setOrderDate(LocalDateTime.now());
        order.setStatus("PENDING_STOCK");
        order.setStockRequestId(UUID.randomUUID().toString());
        order.setRecipientName(request.recipientName());
        order.setRecipientPhone(request.recipientPhone());
        order.setShippingAddress(request.shippingAddress());
        repository.save(order);

        for (OrderItemRequest item : request.items()) {
            ProductResponse product = productClient.getById(item.productId());
            BigDecimal amount = product.price().multiply(BigDecimal.valueOf(item.quantity()));
            totalAmount = totalAmount.add(amount);

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProductId(product.id());
            orderItem.setProductName(product.name());
            orderItem.setQuantity(item.quantity());
            orderItem.setUnitPrice(product.price());
            orderItemRepository.save(orderItem);
        }

        order.setTotalAmount(totalAmount);
        repository.save(order);
        events.publishEvent(new StockReserveRequest(order.getStockRequestId(), order.getId(),
                request.items().stream().map(i -> new StockItem(i.productId(), i.quantity())).toList()));
        return toResponse(order);
    }

    @Transactional
    public OrderResponse update(Long id, OrderUpdateRequest request) {
        Order order = lockOrder(id);
        if (order.getStockRequestId() != null) {
            if (!request.status().equals(order.getStatus())) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Trạng thái kho được cập nhật bởi Inventory; tải lại đơn trước khi sửa");
            }
        } else {
            order.setStatus(request.status());
        }
        order.setCustomerId(request.customerId());
        order.setOrderDate(request.orderDate());
        order.setRecipientName(request.recipientName());
        order.setRecipientPhone(request.recipientPhone());
        order.setShippingAddress(request.shippingAddress());
        return toResponse(repository.save(order));
    }

    @Transactional
    public void delete(Long id) {
        Order order = lockOrder(id);
        if (order.getStockRequestId() != null && !"OUT_OF_STOCK".equals(order.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Không xóa đơn đang chờ kho hoặc đã giữ hàng");
        }
        orderItemRepository.deleteByOrderId(id);
        repository.delete(order);
    }

    @Transactional
    public void recalculate(Long id) {
        Order order = getById(id);
        BigDecimal totalAmount = orderItemRepository.findByOrderId(id).stream()
                .map(item -> item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        order.setTotalAmount(totalAmount);
        repository.save(order);
    }

    private OrderResponse toResponse(Order order) {
        return new OrderResponse(order.getId(), order.getTotalAmount(),
                order.getCustomerId(), order.getOrderDate(), order.getStatus(),
                order.getRecipientName(), order.getRecipientPhone(), order.getShippingAddress(),
                order.getStockRequestId(), order.getStockReason());
    }

    private Order lockOrder(Long id) {
        return repository.findByIdForUpdate(id).orElseThrow(() ->
                new ResourceNotFoundException("Không tìm thấy đơn hàng: " + id));
    }

    @Transactional
    public void applyStockResult(StockReserveResult result) {
        Order order = repository.findByIdForUpdate(result.orderId()).orElseThrow(() ->
                new AmqpRejectAndDontRequeueException("Không tìm thấy đơn nhận kết quả kho"));
        if (!result.eventId().equals(order.getStockRequestId())) {
            throw new AmqpRejectAndDontRequeueException("Kết quả không khớp yêu cầu giữ hàng");
        }
        if (!"PENDING_STOCK".equals(order.getStatus())) return;
        order.setStatus("RESERVED".equals(result.status()) ? "CONFIRMED" : "OUT_OF_STOCK");
        order.setStockReason(result.reason());
        repository.save(order);
        System.out.println("Order Consumer - Đơn #" + order.getId() + ": " + order.getStatus());
    }

    public void requireEditableItems(Long id) {
        if (lockOrder(id).getStockRequestId() != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Không thay đổi sản phẩm của đơn đã gửi yêu cầu giữ hàng");
        }
    }
}

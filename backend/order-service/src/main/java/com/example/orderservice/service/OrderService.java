package com.example.orderservice.service;

import com.example.orderservice.client.ProductClient;
import com.example.orderservice.client.CustomerClient;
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
    private final CustomerClient customers;
    private final NotificationService notifications;
    private final CartRepository carts;
    private final CartItemRepository cartItems;

    public OrderService(OrderRepository repository,
                        OrderItemRepository orderItemRepository,
                        ProductClient productClient, ApplicationEventPublisher events,
                        CustomerClient customers, NotificationService notifications,
                        CartRepository carts, CartItemRepository cartItems) {
        this.repository = repository;
        this.orderItemRepository = orderItemRepository;
        this.productClient = productClient;
        this.events = events;
        this.customers = customers;
        this.notifications = notifications;
        this.carts = carts;
        this.cartItems = cartItems;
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

    @Transactional(readOnly = true)
    public OrderSummaryResponse getSummary() {
        return new OrderSummaryResponse(repository.count(),
                repository.countByStatusIn(List.of("PENDING", "NEW", "PENDING_STOCK", "PROCESSING", "CANCELLING", "FULFILLING")),
                repository.countByStatusIn(List.of("CONFIRMED")),
                repository.countByStatusIn(List.of("COMPLETED", "DELIVERED")),
                repository.countByStatusIn(List.of("CANCELLED", "CANCELED")),
                repository.sumCompletedAmount());
    }

    @Transactional(readOnly = true)
    public List<BestSellingProductResponse> getBestSellingProducts() {
        return orderItemRepository.findBestSelling(org.springframework.data.domain.PageRequest.of(0, 4));
    }

    public PageResponse<OrderResponse> search(String q, String status, Long customerId, int page, int size) {
        org.springframework.data.jpa.domain.Specification<Order> spec = (root, query, cb) -> {
            var filters = new java.util.ArrayList<jakarta.persistence.criteria.Predicate>();
            if (q != null && !q.isBlank()) {
                String term = "%" + q.trim().toLowerCase(java.util.Locale.ROOT).replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
                var name = cb.like(cb.lower(root.get("recipientName")), term, '!');
                var phone = cb.like(root.get("recipientPhone"), term, '!');
                try {
                    long orderId = Long.parseLong(q.trim().replace("#", ""));
                    filters.add(cb.or(name, phone, cb.equal(root.get("id"), orderId)));
                } catch (NumberFormatException ex) { filters.add(cb.or(name, phone)); }
            }
            if (status != null && !status.isBlank()) filters.add(cb.equal(root.get("status"), status));
            if (customerId != null) filters.add(cb.equal(root.get("customerId"), customerId));
            return cb.and(filters.toArray(jakarta.persistence.criteria.Predicate[]::new));
        };
        return PageResponse.of(repository.findAll(spec,
                org.springframework.data.domain.PageRequest.of(page, size, org.springframework.data.domain.Sort.by("id").descending())).map(this::toResponse));
    }

    public OrderResponse getResponse(Long id) {
        return toResponse(getById(id));
    }

    public List<OrderItemResponse> getItems(Long id) {
        getById(id);
        return orderItemRepository.findByOrderId(id).stream().map(item ->
                new OrderItemResponse(item.getId(), id, item.getProductId(), item.getQuantity(),
                        item.getUnitPrice(), item.getProductName())).toList();
    }

    @Transactional
    public OrderResponse createOrder(OrderRequest request) {
        CustomerResponse customer = customers.getById(request.customerId());
        if (!Boolean.TRUE.equals(customer.active()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Khách hàng đã ngừng hoạt động");
        BigDecimal totalAmount = BigDecimal.ZERO;
        Order order = new Order();
        order.setCustomerId(customer.id());
        order.setCustomerName(customer.name());
        order.setCustomerEmail(customer.email());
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
        if (java.util.Set.of("CANCELLED", "CANCELED", "COMPLETED", "DELIVERED", "FULFILLING", "CANCELLING").contains(order.getStatus()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Không sửa đơn đã kết thúc hoặc đang chuyển trạng thái");
        if (order.getStockRequestId() != null && !order.getCustomerId().equals(request.customerId()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Không đổi khách hàng của đơn đã gửi kho");
        if (!order.getCustomerId().equals(request.customerId())) {
            CustomerResponse customer = customers.getById(request.customerId());
            order.setCustomerName(customer.name());
            order.setCustomerEmail(customer.email());
        }
        if (!request.status().equals(order.getStatus()))
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Trạng thái đơn chỉ thay đổi qua quy trình đặt, hủy hoặc hoàn tất đơn");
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
        if (java.util.Set.of("COMPLETED", "DELIVERED", "CANCELLED", "CANCELED").contains(order.getStatus()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Không xóa đơn đã kết thúc");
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
                order.getStockRequestId(), order.getStockReason(), order.getCustomerName(), order.getCustomerEmail());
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
        notifications.record("stock-result:" + result.eventId(), "ORDER", order.getCustomerId(),
                order.getId(), "Kết quả đơn #" + order.getId() + ": " + order.getStatus()
                        + (result.reason() == null ? "" : " — " + result.reason()));
    }

    public void requireEditableItems(Long id) {
        Order order = lockOrder(id);
        if (order.getStockRequestId() != null || java.util.Set.of("COMPLETED", "DELIVERED", "CANCELLED", "CANCELED").contains(order.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Không thay đổi sản phẩm của đơn đã gửi yêu cầu giữ hàng");
        }
    }

    public boolean hasCustomerOrders(Long customerId) { return repository.existsByCustomerId(customerId); }
    public boolean hasCustomerReferences(Long id) { return repository.existsByCustomerId(id) || carts.existsByCustomerId(id); }
    public boolean hasProductReferences(Long id) { return orderItemRepository.existsByProductId(id) || cartItems.existsByProductId(id); }

    @Transactional
    public OrderResponse changeState(Long id, String action) {
        Order order = lockOrder(id);
        if ("RELEASE".equals(action) && "CANCELLED".equals(order.getStatus())) return toResponse(order);
        if ("COMMIT".equals(action) && "COMPLETED".equals(order.getStatus())) return toResponse(order);
        if (("RELEASE".equals(action) && "CANCELLING".equals(order.getStatus()))
                || ("COMMIT".equals(action) && "FULFILLING".equals(order.getStatus()))) return toResponse(order);
        if (order.getStockRequestId() == null)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đơn Lab cũ chỉ xem/sửa thông tin, không tự chuyển tồn");
        if (!"CONFIRMED".equals(order.getStatus()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Chỉ xử lý đơn đã được kho xác nhận");
        customers.getById(order.getCustomerId());
        order.setStockActionPreviousStatus(order.getStatus());
        order.setStockActionId(UUID.randomUUID().toString());
        order.setStatus("RELEASE".equals(action) ? "CANCELLING" : "FULFILLING");
        events.publishEvent(new StockActionRequest(order.getStockActionId(), id, order.getStockRequestId(), action));
        return toResponse(repository.save(order));
    }

    @Transactional
    public void applyStockActionResult(StockActionResult result) {
        Order order = lockOrder(result.orderId());
        if (!result.eventId().equals(order.getStockActionId()))
            throw new AmqpRejectAndDontRequeueException("Kết quả không khớp thao tác xử lý đơn");
        String expected = "RELEASE".equals(result.action()) ? "CANCELLING" : "FULFILLING";
        if (!expected.equals(order.getStatus())) return;
        String successful = "RELEASE".equals(result.action()) ? "RELEASED" : "COMMITTED";
        order.setStatus(successful.equals(result.status())
                ? ("RELEASE".equals(result.action()) ? "CANCELLED" : "COMPLETED")
                : order.getStockActionPreviousStatus());
        order.setStockReason(result.reason());
        repository.save(order);
        notifications.record("stock-action:" + result.eventId(), "ORDER", order.getCustomerId(), order.getId(),
                "Đơn #" + order.getId() + ": " + order.getStatus()
                        + (result.reason() == null ? "" : " — " + result.reason()));
    }
}

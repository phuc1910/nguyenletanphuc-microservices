package com.example.orderservice.service;

import com.example.orderservice.client.ProductClient;
import com.example.orderservice.dto.*;
import com.example.orderservice.entity.*;
import com.example.orderservice.repository.*;
import com.example.orderservice.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderService {
    private final OrderRepository repository;
    private final OrderItemRepository orderItemRepository;
    private final ProductClient productClient;

    public OrderService(OrderRepository repository,
                        OrderItemRepository orderItemRepository,
                        ProductClient productClient) {
        this.repository = repository;
        this.orderItemRepository = orderItemRepository;
        this.productClient = productClient;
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
        order.setStatus("PENDING");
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
        return toResponse(order);
    }

    public OrderResponse update(Long id, OrderUpdateRequest request) {
        Order order = getById(id);
        order.setCustomerId(request.customerId());
        order.setOrderDate(request.orderDate());
        order.setStatus(request.status());
        order.setRecipientName(request.recipientName());
        order.setRecipientPhone(request.recipientPhone());
        order.setShippingAddress(request.shippingAddress());
        return toResponse(repository.save(order));
    }

    @Transactional
    public void delete(Long id) {
        Order order = getById(id);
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
                order.getRecipientName(), order.getRecipientPhone(), order.getShippingAddress());
    }
}

package com.example.orderservice.service;

import com.example.orderservice.entity.OrderItem;
import com.example.orderservice.repository.OrderItemRepository;
import com.example.orderservice.client.ProductClient;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import org.springframework.transaction.annotation.Transactional;
import com.example.orderservice.exception.ResourceNotFoundException;

@Service
@Transactional
public class OrderItemService {

    private final OrderItemRepository repository;
    private final OrderService orderService;
    private final ProductClient productClient;

    public OrderItemService(
            OrderItemRepository repository,
            OrderService orderService, ProductClient productClient) {

        this.repository = repository;
        this.orderService = orderService;
        this.productClient = productClient;
    }

    public List<OrderItem> getAll() {
        return repository.findAll();
    }

    public OrderItem getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order item not found"));
    }

    public OrderItem create(OrderItem data) {
        OrderItem item = new OrderItem();
        applyData(item, data);
        OrderItem saved = repository.saveAndFlush(item);
        orderService.recalculate(saved.getOrder().getId());
        return saved;
    }

    public OrderItem update(Long id, OrderItem data) {
        OrderItem item = getById(id);
        Long oldOrderId = item.getOrder().getId();
        orderService.requireEditableItems(oldOrderId);
        applyData(item, data);
        OrderItem saved = repository.saveAndFlush(item);
        orderService.recalculate(oldOrderId);
        if (!oldOrderId.equals(saved.getOrder().getId()))
            orderService.recalculate(saved.getOrder().getId());
        return saved;
    }

    public void delete(Long id) {
        OrderItem item = getById(id);
        Long orderId = item.getOrder().getId();
        orderService.requireEditableItems(orderId);
        repository.delete(item);
        repository.flush();
        orderService.recalculate(orderId);
    }

    private void applyData(OrderItem item, OrderItem data) {

        if (data.getOrder() == null
                || data.getOrder().getId() == null
                || data.getProductId() == null
                || data.getProductId() <= 0
                || data.getQuantity() == null
                || data.getQuantity() <= 0
                || data.getUnitPrice() == null
                || data.getUnitPrice().signum() <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid order item data");
        }

        orderService.requireEditableItems(data.getOrder().getId());
        item.setOrder(
                orderService.getById(data.getOrder().getId()));

        if (item.getProductId() == null || !item.getProductId().equals(data.getProductId())) {
            item.setProductName(productClient.getById(data.getProductId()).name());
        }
        item.setProductId(data.getProductId());
        item.setQuantity(data.getQuantity());
        item.setUnitPrice(data.getUnitPrice());
    }
}

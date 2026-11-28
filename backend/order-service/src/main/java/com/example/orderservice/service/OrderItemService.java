package com.example.orderservice.service;

import com.example.orderservice.entity.OrderItem;
import com.example.orderservice.repository.OrderItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class OrderItemService {

    private final OrderItemRepository repository;
    private final OrderService orderService;

    public OrderItemService(
            OrderItemRepository repository,
            OrderService orderService) {

        this.repository = repository;
        this.orderService = orderService;
    }

    public List<OrderItem> getAll() {
        return repository.findAll();
    }

    public OrderItem getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order item not found"));
    }

    public OrderItem create(OrderItem data) {
        OrderItem item = new OrderItem();
        applyData(item, data);
        return repository.save(item);
    }

    public OrderItem update(Long id, OrderItem data) {
        OrderItem item = getById(id);
        applyData(item, data);
        return repository.save(item);
    }

    public void delete(Long id) {
        repository.delete(getById(id));
    }

    private void applyData(OrderItem item, OrderItem data) {

        if (data.getOrder() == null
                || data.getOrder().getId() == null
                || data.getProductId() == null
                || data.getProductId() <= 0
                || data.getQuantity() == null
                || data.getQuantity() <= 0
                || data.getUnitPrice() == null
                || data.getUnitPrice().signum() < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid order item data");
        }

        item.setOrder(
                orderService.getById(data.getOrder().getId()));

        item.setProductId(data.getProductId());
        item.setQuantity(data.getQuantity());
        item.setUnitPrice(data.getUnitPrice());
    }
}
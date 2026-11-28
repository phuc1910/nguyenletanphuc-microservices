package com.example.orderservice.service;

import com.example.orderservice.entity.Order;
import com.example.orderservice.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class OrderService {

    private final OrderRepository repository;

    public OrderService(OrderRepository repository) {
        this.repository = repository;
    }

    public List<Order> getAll() {
        return repository.findAll();
    }

    public Order getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));
    }

    public Order create(Order data) {
        validate(data);
        data.setId(null);
        return repository.save(data);
    }

    public Order update(Long id, Order data) {
        validate(data);

        Order order = getById(id);
        order.setCustomerId(data.getCustomerId());
        order.setOrderDate(data.getOrderDate());
        order.setStatus(data.getStatus());

        return repository.save(order);
    }

    public void delete(Long id) {
        repository.delete(getById(id));
    }

    private void validate(Order data) {

        if (data.getCustomerId() == null
                || data.getCustomerId() <= 0
                || data.getOrderDate() == null
                || data.getStatus() == null
                || data.getStatus().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid order data");
        }
    }
}
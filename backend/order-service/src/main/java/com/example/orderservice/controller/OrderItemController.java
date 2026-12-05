package com.example.orderservice.controller;

import com.example.orderservice.dto.*;
import com.example.orderservice.entity.*;
import com.example.orderservice.service.OrderItemService;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/order-items")
public class OrderItemController {
    private final OrderItemService service;

    public OrderItemController(OrderItemService service) {
        this.service = service;
    }

    private OrderItem entity(OrderItemCrudRequest r) {
        OrderItem e = new OrderItem();
        Order order = new Order();
        order.setId(r.orderId());
        e.setOrder(order);
        e.setProductId(r.productId());
        e.setQuantity(r.quantity());
        e.setUnitPrice(r.unitPrice());
        return e;
    }

    private OrderItemResponse response(OrderItem e) {
        return new OrderItemResponse(e.getId(), e.getOrder().getId(), e.getProductId(), e.getQuantity(),
                e.getUnitPrice(), e.getProductName());
    }

    @GetMapping
    public List<OrderItemResponse> getAll() {
        return service.getAll().stream().map(this::response).toList();
    }

    @GetMapping("/{id}")
    public OrderItemResponse getById(@PathVariable Long id) {
        return response(service.getById(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderItemResponse create(@Valid @RequestBody OrderItemCrudRequest request) {
        return response(service.create(entity(request)));
    }

    @PutMapping("/{id}")
    public OrderItemResponse update(@PathVariable Long id, @Valid @RequestBody OrderItemCrudRequest request) {
        return response(service.update(id, entity(request)));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}

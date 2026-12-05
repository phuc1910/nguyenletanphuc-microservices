package com.example.orderservice.controller;

import com.example.orderservice.dto.*;
import com.example.orderservice.entity.*;
import com.example.orderservice.service.CartService;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/carts")
public class CartController {
    private final CartService service;

    public CartController(CartService service) {
        this.service = service;
    }

    private Cart entity(CartRequest r) {
        Cart e = new Cart();
        e.setCustomerId(r.customerId());
        return e;
    }

    private CartResponse response(Cart e) {
        return new CartResponse(e.getId(), e.getCustomerId());
    }

    @GetMapping
    public List<CartResponse> getAll() {
        return service.getAll().stream().map(this::response).toList();
    }

    @GetMapping("/{id}")
    public CartResponse getById(@PathVariable Long id) {
        return response(service.getById(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CartResponse create(@Valid @RequestBody CartRequest request) {
        return response(service.create(entity(request)));
    }

    @PutMapping("/{id}")
    public CartResponse update(@PathVariable Long id, @Valid @RequestBody CartRequest request) {
        return response(service.update(id, entity(request)));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}

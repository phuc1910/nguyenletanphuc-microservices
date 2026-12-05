package com.example.orderservice.controller;

import com.example.orderservice.dto.*;
import com.example.orderservice.entity.*;
import com.example.orderservice.service.CartItemService;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart-items")
public class CartItemController {
    private final CartItemService service;

    public CartItemController(CartItemService service) {
        this.service = service;
    }

    private CartItem entity(CartItemRequest r) {
        CartItem e = new CartItem();
        Cart cart = new Cart();
        cart.setId(r.cartId());
        e.setCart(cart);
        e.setProductId(r.productId());
        e.setQuantity(r.quantity());
        return e;
    }

    private CartItemResponse response(CartItem e) {
        return new CartItemResponse(e.getId(), e.getCart().getId(), e.getProductId(), e.getQuantity());
    }

    @GetMapping
    public List<CartItemResponse> getAll() {
        return service.getAll().stream().map(this::response).toList();
    }

    @GetMapping("/{id}")
    public CartItemResponse getById(@PathVariable Long id) {
        return response(service.getById(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CartItemResponse create(@Valid @RequestBody CartItemRequest request) {
        return response(service.create(entity(request)));
    }

    @PutMapping("/{id}")
    public CartItemResponse update(@PathVariable Long id, @Valid @RequestBody CartItemRequest request) {
        return response(service.update(id, entity(request)));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}

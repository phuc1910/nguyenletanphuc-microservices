package com.example.orderservice.service;

import com.example.orderservice.entity.CartItem;
import com.example.orderservice.repository.CartItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import com.example.orderservice.exception.ResourceNotFoundException;

@Service
public class CartItemService {

    private final CartItemRepository repository;
    private final CartService cartService;
    private final com.example.orderservice.client.ProductClient products;

    public CartItemService(
            CartItemRepository repository,
            CartService cartService, com.example.orderservice.client.ProductClient products) {

        this.repository = repository;
        this.cartService = cartService;
        this.products = products;
    }

    public List<CartItem> getAll() {
        return repository.findAll();
    }

    public CartItem getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));
    }

    public CartItem create(CartItem data) {
        CartItem item = new CartItem();
        applyData(item, data);
        return repository.save(item);
    }

    public CartItem update(Long id, CartItem data) {
        CartItem item = getById(id);
        applyData(item, data);
        return repository.save(item);
    }

    public void delete(Long id) {
        repository.delete(getById(id));
    }

    private void applyData(CartItem item, CartItem data) {

        if (data.getCart() == null
                || data.getCart().getId() == null
                || data.getProductId() == null
                || data.getProductId() <= 0
                || data.getQuantity() == null
                || data.getQuantity() <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid cart item data");
        }

        item.setCart(
                cartService.getById(data.getCart().getId()));

        products.getById(data.getProductId());
        item.setProductId(data.getProductId());
        item.setQuantity(data.getQuantity());
    }
}

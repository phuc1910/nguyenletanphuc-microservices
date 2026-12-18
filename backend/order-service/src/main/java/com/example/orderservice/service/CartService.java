package com.example.orderservice.service;

import com.example.orderservice.entity.Cart;
import com.example.orderservice.repository.CartRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import org.springframework.transaction.annotation.Transactional;
import com.example.orderservice.repository.CartItemRepository;
import com.example.orderservice.exception.ResourceNotFoundException;

@Service
public class CartService {

    private final CartRepository repository;
    private final CartItemRepository items;
    private final com.example.orderservice.client.CustomerClient customers;

    public CartService(CartRepository repository, CartItemRepository items,
            com.example.orderservice.client.CustomerClient customers) {
        this.repository = repository;
        this.items = items;
        this.customers = customers;
    }

    public List<Cart> getAll() {
        return repository.findAll();
    }

    public Cart getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found"));
    }

    public Cart create(Cart data) {
        validate(data);
        data.setId(null);
        return repository.save(data);
    }

    public Cart update(Long id, Cart data) {
        validate(data);

        Cart cart = getById(id);
        cart.setCustomerId(data.getCustomerId());

        return repository.save(cart);
    }

    @Transactional
    public void delete(Long id) {
        Cart cart = getById(id);
        items.deleteByCartId(id);
        repository.delete(cart);
    }

    private void validate(Cart data) {
        if (data.getCustomerId() == null || data.getCustomerId() <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Customer ID is required");
        }
        if (!Boolean.TRUE.equals(customers.getById(data.getCustomerId()).active()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Khách hàng đã ngừng hoạt động");
    }
}

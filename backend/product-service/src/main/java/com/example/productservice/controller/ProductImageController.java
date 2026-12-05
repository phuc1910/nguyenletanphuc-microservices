package com.example.productservice.controller;

import com.example.productservice.dto.*;
import com.example.productservice.entity.*;
import com.example.productservice.service.ProductImageService;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/product-images")
public class ProductImageController {
    private final ProductImageService service;

    public ProductImageController(ProductImageService service) {
        this.service = service;
    }

    private ProductImage entity(ProductImageRequest r) {
        ProductImage e = new ProductImage();
        Product product = new Product();
        product.setId(r.productId());
        e.setProduct(product);
        e.setImageUrl(r.imageUrl());
        return e;
    }

    private ProductImageResponse response(ProductImage e) {
        return new ProductImageResponse(e.getId(), e.getProduct().getId(), e.getImageUrl());
    }

    @GetMapping
    public List<ProductImageResponse> getAll() {
        return service.getAll().stream().map(this::response).toList();
    }

    @GetMapping("/{id}")
    public ProductImageResponse getById(@PathVariable Long id) {
        return response(service.getById(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductImageResponse create(@Valid @RequestBody ProductImageRequest request) {
        return response(service.create(entity(request)));
    }

    @PutMapping("/{id}")
    public ProductImageResponse update(@PathVariable Long id, @Valid @RequestBody ProductImageRequest request) {
        return response(service.update(id, entity(request)));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}

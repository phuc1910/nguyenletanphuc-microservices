package com.example.productservice.service;

import com.example.productservice.entity.ProductImage;
import com.example.productservice.repository.ProductImageRepository;
import com.example.productservice.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import com.example.productservice.exception.ResourceNotFoundException;

@Service
public class ProductImageService {

    private final ProductImageRepository repository;
    private final ProductRepository productRepository;

    public ProductImageService(
            ProductImageRepository repository,
            ProductRepository productRepository) {

        this.repository = repository;
        this.productRepository = productRepository;
    }

    public List<ProductImage> getAll() {
        return repository.findAll();
    }

    public ProductImage getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product image not found"));
    }

    public ProductImage create(ProductImage data) {
        ProductImage image = new ProductImage();
        applyData(image, data);
        return repository.save(image);
    }

    public ProductImage update(Long id, ProductImage data) {
        ProductImage image = getById(id);
        applyData(image, data);
        return repository.save(image);
    }

    public void delete(Long id) {
        repository.delete(getById(id));
    }

    private void applyData(ProductImage image, ProductImage data) {

        if (data.getImageUrl() == null || data.getImageUrl().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Image URL is required");
        }

        if (data.getProduct() == null
                || data.getProduct().getId() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Product ID is required");
        }

        image.setImageUrl(data.getImageUrl());

        image.setProduct(
                productRepository.findById(data.getProduct().getId())
                        .orElseThrow(() -> new ResourceNotFoundException("Product not found")));
    }
}

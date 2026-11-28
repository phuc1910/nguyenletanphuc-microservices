package com.example.productservice.service;

import com.example.productservice.entity.Product;
import com.example.productservice.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository repository;
    private final CategoryService categoryService;
    private final BrandService brandService;

    public ProductService(
            ProductRepository repository,
            CategoryService categoryService,
            BrandService brandService) {

        this.repository = repository;
        this.categoryService = categoryService;
        this.brandService = brandService;
    }

    public List<Product> getAll() {
        return repository.findAll();
    }

    public Product getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Product not found"));
    }

    public Product create(Product data) {
        Product product = new Product();
        applyData(product, data);
        return repository.save(product);
    }

    public Product update(Long id, Product data) {
        Product product = getById(id);
        applyData(product, data);
        return repository.save(product);
    }

    public void delete(Long id) {
        repository.delete(getById(id));
    }

    private void applyData(Product product, Product data) {

        if (data.getName() == null || data.getName().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Name is required");
        }

        if (data.getPrice() == null || data.getPrice().signum() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid price");
        }

        if (data.getQuantity() == null || data.getQuantity() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid quantity");
        }

        if (data.getCategory() == null
                || data.getCategory().getId() == null
                || data.getBrand() == null
                || data.getBrand().getId() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Category and Brand are required");
        }

        product.setName(data.getName());
        product.setPrice(data.getPrice());
        product.setQuantity(data.getQuantity());

        product.setCategory(
                categoryService.getById(data.getCategory().getId()));

        product.setBrand(
                brandService.getById(data.getBrand().getId()));
    }
}
package com.example.productservice.service;

import com.example.productservice.dto.ProductRequest;
import com.example.productservice.dto.ProductResponse;
import com.example.productservice.entity.Product;
import com.example.productservice.exception.ResourceNotFoundException;
import com.example.productservice.repository.ProductRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ProductService {
    private final ProductRepository repository;
    private final CategoryService categoryService;
    private final BrandService brandService;

    public ProductService(ProductRepository repository, CategoryService categoryService, BrandService brandService) {
        this.repository = repository;
        this.categoryService = categoryService;
        this.brandService = brandService;
    }

    private ProductResponse toResponse(Product product) {
        return new ProductResponse(product.getId(), product.getName(), product.getPrice(),
                product.getQuantity(), product.getCategory().getId(), product.getBrand().getId());
    }

    public List<ProductResponse> getAll() {
        return repository.findAll().stream().map(this::toResponse).toList();
    }

    public ProductResponse getById(Long id) {
        Product product = repository.findById(id).orElseThrow(() ->
                new ResourceNotFoundException("Không tìm thấy sản phẩm: " + id));
        return toResponse(product);
    }

    public ProductResponse create(ProductRequest request) {
        Product product = new Product();
        applyData(product, request);
        return toResponse(repository.save(product));
    }

    public ProductResponse update(Long id, ProductRequest request) {
        Product product = repository.findById(id).orElseThrow(() ->
                new ResourceNotFoundException("Không tìm thấy sản phẩm: " + id));
        applyData(product, request);
        return toResponse(repository.save(product));
    }

    public void delete(Long id) {
        Product product = repository.findById(id).orElseThrow(() ->
                new ResourceNotFoundException("Không tìm thấy sản phẩm: " + id));
        repository.delete(product);
    }

    private void applyData(Product product, ProductRequest request) {
        product.setName(request.name());
        product.setPrice(request.price());
        product.setQuantity(request.quantity());
        product.setCategory(categoryService.getById(request.categoryId()));
        product.setBrand(brandService.getById(request.brandId()));
    }
}

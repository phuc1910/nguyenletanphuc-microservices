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
    private final com.example.productservice.client.ReferenceClient references;

    public ProductService(ProductRepository repository, CategoryService categoryService, BrandService brandService,
            com.example.productservice.client.ReferenceClient references) {
        this.repository = repository;
        this.categoryService = categoryService;
        this.brandService = brandService;
        this.references = references;
    }

    private ProductResponse toResponse(Product product) {
        return new ProductResponse(product.getId(), product.getName(), product.getPrice(),
                product.getQuantity(), product.getCategory().getId(), product.getBrand().getId());
    }

    public List<ProductResponse> getAll() {
        return repository.findAll().stream().map(this::toResponse).toList();
    }

    public com.example.productservice.dto.PageResponse<ProductResponse> search(String q, Long categoryId, Long brandId, int page, int size) {
        org.springframework.data.jpa.domain.Specification<Product> spec = (root, query, cb) -> {
            var filters = new java.util.ArrayList<jakarta.persistence.criteria.Predicate>();
            if (q != null && !q.isBlank()) {
                String term = "%" + q.trim().toLowerCase(java.util.Locale.ROOT).replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
                filters.add(cb.like(cb.lower(root.get("name")), term, '!'));
            }
            if (categoryId != null) filters.add(cb.equal(root.get("category").get("id"), categoryId));
            if (brandId != null) filters.add(cb.equal(root.get("brand").get("id"), brandId));
            return cb.and(filters.toArray(jakarta.persistence.criteria.Predicate[]::new));
        };
        return com.example.productservice.dto.PageResponse.of(repository.findAll(spec,
                org.springframework.data.domain.PageRequest.of(page, size, org.springframework.data.domain.Sort.by("id").descending())).map(this::toResponse));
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
        if (references.productIsUsed(id))
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.CONFLICT,
                    "Sản phẩm còn được kho, đơn hoặc giỏ hàng sử dụng nên không thể xóa");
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

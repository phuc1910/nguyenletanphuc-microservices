package com.example.productservice.controller;

import com.example.productservice.dto.*;
import com.example.productservice.entity.*;
import com.example.productservice.service.CategoryService;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {
    private final CategoryService service;

    public CategoryController(CategoryService service) {
        this.service = service;
    }

    private Category entity(CategoryRequest r) {
        Category e = new Category();
        e.setName(r.name());
        e.setDescription(r.description());
        e.setParentId(r.parentId());
        return e;
    }

    private CategoryResponse response(Category e) {
        return new CategoryResponse(e.getId(), e.getName(), e.getDescription(), e.getParentId(),
                e.getParentId() == null ? null : service.getById(e.getParentId()).getName());
    }

    @GetMapping
    public List<CategoryResponse> getAll() {
        return service.getAll().stream().map(this::response).toList();
    }

    @GetMapping("/{id}")
    public CategoryResponse getById(@PathVariable Long id) {
        return response(service.getById(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryResponse create(@Valid @RequestBody CategoryRequest request) {
        return response(service.create(entity(request)));
    }

    @PutMapping("/{id}")
    public CategoryResponse update(@PathVariable Long id, @Valid @RequestBody CategoryRequest request) {
        return response(service.update(id, entity(request)));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}

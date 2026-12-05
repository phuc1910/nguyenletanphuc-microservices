package com.example.productservice.controller;

import com.example.productservice.dto.*;
import com.example.productservice.entity.*;
import com.example.productservice.service.BrandService;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/brands")
public class BrandController {
    private final BrandService service;

    public BrandController(BrandService service) {
        this.service = service;
    }

    private Brand entity(BrandRequest r) {
        Brand e = new Brand();
        e.setName(r.name());
        e.setDescription(r.description());
        return e;
    }

    private BrandResponse response(Brand e) {
        return new BrandResponse(e.getId(), e.getName(), e.getDescription());
    }

    @GetMapping
    public List<BrandResponse> getAll() {
        return service.getAll().stream().map(this::response).toList();
    }

    @GetMapping("/{id}")
    public BrandResponse getById(@PathVariable Long id) {
        return response(service.getById(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BrandResponse create(@Valid @RequestBody BrandRequest request) {
        return response(service.create(entity(request)));
    }

    @PutMapping("/{id}")
    public BrandResponse update(@PathVariable Long id, @Valid @RequestBody BrandRequest request) {
        return response(service.update(id, entity(request)));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}

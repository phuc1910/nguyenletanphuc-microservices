package com.example.productservice.service;

import com.example.productservice.entity.Brand;
import com.example.productservice.repository.BrandRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import com.example.productservice.exception.ResourceNotFoundException;

@Service
public class BrandService {

    private final BrandRepository repository;

    public BrandService(BrandRepository repository) {
        this.repository = repository;
    }

    public List<Brand> getAll() {
        return repository.findAll();
    }

    public Brand getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found"));
    }

    public Brand create(Brand data) {
        validate(data);
        data.setId(null);
        return repository.save(data);
    }

    public Brand update(Long id, Brand data) {
        validate(data);

        Brand brand = getById(id);
        brand.setName(data.getName());
        brand.setDescription(data.getDescription());

        return repository.save(brand);
    }

    public void delete(Long id) {
        repository.delete(getById(id));
    }

    private void validate(Brand data) {
        if (data.getName() == null || data.getName().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Name is required");
        }
    }
}

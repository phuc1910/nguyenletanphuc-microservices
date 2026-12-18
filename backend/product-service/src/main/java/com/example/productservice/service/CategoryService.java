package com.example.productservice.service;

import com.example.productservice.entity.Category;
import com.example.productservice.repository.CategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import com.example.productservice.exception.ResourceNotFoundException;

@Service
public class CategoryService {

    private final CategoryRepository repository;

    public CategoryService(CategoryRepository repository) {
        this.repository = repository;
    }

    public List<Category> getAll() {
        return repository.findAll();
    }

    public Category getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
    }

    public Category create(Category data) {
        validate(data);
        validateParent(null, data.getParentId());
        data.setId(null);
        return repository.save(data);
    }

    public Category update(Long id, Category data) {
        validate(data);

        Category category = getById(id);
        validateParent(id, data.getParentId());
        category.setName(data.getName());
        category.setDescription(data.getDescription());
        category.setParentId(data.getParentId());

        return repository.save(category);
    }

    public void delete(Long id) {
        if (repository.existsByParentId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Danh mục đang có danh mục con. Hãy chuyển hoặc xóa danh mục con trước.");
        }
        repository.delete(getById(id));
    }

    private void validateParent(Long id, Long parentId) {
        var visited = new java.util.HashSet<Long>();
        Long current = parentId;
        while (current != null) {
            if (current.equals(id) || !visited.add(current)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể chọn chính danh mục hoặc danh mục con làm danh mục cha.");
            }
            current = getById(current).getParentId();
        }
    }

    private void validate(Category data) {
        if (data.getName() == null || data.getName().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Name is required");
        }
    }
}

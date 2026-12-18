package com.example.productservice.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record CategoryResponse(Long id, String name, String description, Long parentId, String parentName) {
}

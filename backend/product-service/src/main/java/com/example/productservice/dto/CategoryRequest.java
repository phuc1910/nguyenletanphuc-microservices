package com.example.productservice.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record CategoryRequest(
        @NotBlank @Size(max = 200) String name,
        @Size(max = 255) String description,
        @Positive Long parentId) {
}

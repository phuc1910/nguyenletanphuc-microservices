package com.example.productservice.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record ProductImageRequest(
        @NotNull @Positive Long productId,
        @NotBlank @Size(max = 255) String imageUrl) {
}

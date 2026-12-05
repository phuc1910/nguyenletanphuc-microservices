package com.example.productservice.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record ProductImageResponse(Long id, Long productId, String imageUrl) {
}

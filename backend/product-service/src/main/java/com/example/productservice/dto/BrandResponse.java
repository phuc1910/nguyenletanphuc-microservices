package com.example.productservice.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record BrandResponse(Long id, String name, String description) {
}

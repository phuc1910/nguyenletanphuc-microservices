package com.example.inventoryservice.dto;

import jakarta.validation.constraints.*;

public record StockItem(@NotNull @Positive Long productId,
        @NotNull @Positive @Max(1000000) Integer quantity) {}

package com.example.inventoryservice.dto;

import jakarta.validation.constraints.*;

public record StockReceiptRequest(@NotNull @Positive @Max(1000000) Integer quantity,
        @Pattern(regexp = "[0-9a-fA-F-]{36}") String requestId) {}

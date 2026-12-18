package com.example.inventoryservice.dto;

import jakarta.validation.constraints.*;
public record StockReceiptEvent(
        @NotBlank @Pattern(regexp = "[0-9a-fA-F-]{36}") String eventId,
        @NotNull @Positive Long movementId,
        @NotNull @Positive Long productId,
        @NotNull @Positive Integer quantity,
        @NotNull @Min(0) Integer onHand,
        @NotBlank String occurredAt) {}

package com.example.inventoryservice.dto;

import jakarta.validation.constraints.*;

public record StockReserveResult(
        @NotBlank @Pattern(regexp = "[0-9a-fA-F-]{36}") String eventId,
        @NotNull @Positive Long orderId,
        @NotBlank @Pattern(regexp = "RESERVED|REJECTED") String status,
        @Size(max = 500) String reason) {}

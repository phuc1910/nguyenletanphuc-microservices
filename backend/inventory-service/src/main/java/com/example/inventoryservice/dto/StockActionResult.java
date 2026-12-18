package com.example.inventoryservice.dto;

import jakarta.validation.constraints.*;
public record StockActionResult(
        @NotBlank @Pattern(regexp = "[0-9a-fA-F-]{36}") String eventId,
        @NotNull @Positive Long orderId,
        @NotBlank @Pattern(regexp = "RELEASE|COMMIT") String action,
        @NotBlank @Pattern(regexp = "RELEASED|COMMITTED|REJECTED") String status,
        @Size(max = 500) String reason) {}

package com.example.inventoryservice.dto;

import jakarta.validation.constraints.*;
public record StockActionRequest(
        @NotBlank @Pattern(regexp = "[0-9a-fA-F-]{36}") String eventId,
        @NotNull @Positive Long orderId,
        @NotBlank @Pattern(regexp = "[0-9a-fA-F-]{36}") String reservationEventId,
        @NotBlank @Pattern(regexp = "RELEASE|COMMIT") String action) {}

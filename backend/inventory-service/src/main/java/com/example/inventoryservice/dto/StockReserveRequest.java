package com.example.inventoryservice.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record StockReserveRequest(
        @NotBlank @Pattern(regexp = "[0-9a-fA-F-]{36}") String eventId,
        @NotNull @Positive Long orderId,
        @NotEmpty @Size(max = 1000) List<@NotNull @Valid StockItem> items) {}

package com.example.inventoryservice.dto;

import jakarta.validation.constraints.*;

public record InventoryRequest(@NotNull @Positive Long productId,
        @NotNull @Min(0) Integer onHand) {}

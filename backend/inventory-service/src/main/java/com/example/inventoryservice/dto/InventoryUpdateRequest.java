package com.example.inventoryservice.dto;

import jakarta.validation.constraints.*;

public record InventoryUpdateRequest(@NotNull @Min(0) Integer onHand) {}

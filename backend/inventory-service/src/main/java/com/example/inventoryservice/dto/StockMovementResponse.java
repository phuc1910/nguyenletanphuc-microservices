package com.example.inventoryservice.dto;

import java.time.LocalDateTime;

public record StockMovementResponse(Long id, Long inventoryItemId, String movementType,
        Integer quantity, LocalDateTime createdAt) {}

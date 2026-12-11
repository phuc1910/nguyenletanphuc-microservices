package com.example.inventoryservice.dto;

public record InventoryResponse(Long id, Long productId, Integer onHand, Integer reserved,
        Integer available) {}

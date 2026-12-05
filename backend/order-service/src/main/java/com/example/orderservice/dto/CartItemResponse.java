package com.example.orderservice.dto;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
public record CartItemResponse(Long id, Long cartId, Long productId, Integer quantity) {}

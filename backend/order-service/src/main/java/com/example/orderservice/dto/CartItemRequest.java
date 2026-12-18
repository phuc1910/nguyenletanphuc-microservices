package com.example.orderservice.dto;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
public record CartItemRequest(
    @NotNull @Positive Long cartId,
    @NotNull @Positive Long productId,
    @NotNull @Positive @Max(1000000) Integer quantity
) {}

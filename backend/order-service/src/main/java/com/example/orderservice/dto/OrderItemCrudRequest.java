package com.example.orderservice.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record OrderItemCrudRequest(@NotNull @Positive Long orderId,
        @NotNull @Positive Long productId, @NotNull @Positive Integer quantity,
        @NotNull @Positive BigDecimal unitPrice) {}

package com.example.orderservice.dto;

import jakarta.validation.constraints.*;

public record OrderItemRequest(
        @NotNull @Positive Long productId,
        @NotNull @Max(1000000) @Min(value = 1, message = "Số lượng phải lớn hơn 0") Integer quantity
) {}

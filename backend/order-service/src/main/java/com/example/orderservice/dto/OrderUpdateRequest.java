package com.example.orderservice.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

public record OrderUpdateRequest(@NotNull @Positive Long customerId,
        @NotNull LocalDateTime orderDate, @NotBlank String status,
        @Size(max = 200) String recipientName,
        @Size(max = 30) String recipientPhone,
        @Size(max = 500) String shippingAddress) {}

package com.example.orderservice.dto;

import jakarta.validation.constraints.*;

public record EmailMessage(
        @NotNull @Positive Long orderId,
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Size(max = 1000) String content) {}

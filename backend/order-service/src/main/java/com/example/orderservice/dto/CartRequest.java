package com.example.orderservice.dto;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
public record CartRequest(
    @NotNull @Positive Long customerId
) {}

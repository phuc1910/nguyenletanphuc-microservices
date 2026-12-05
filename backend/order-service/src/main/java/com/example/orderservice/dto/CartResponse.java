package com.example.orderservice.dto;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
public record CartResponse(Long id, Long customerId) {}

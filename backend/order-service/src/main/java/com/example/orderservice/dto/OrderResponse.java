package com.example.orderservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record OrderResponse(Long id, BigDecimal totalAmount,
        Long customerId, LocalDateTime orderDate, String status,
        String recipientName, String recipientPhone, String shippingAddress,
        String stockRequestId, String stockReason, String customerName, String customerEmail) {}

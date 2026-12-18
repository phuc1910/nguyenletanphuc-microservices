package com.example.orderservice.dto;

import java.math.BigDecimal;

public record OrderSummaryResponse(long totalOrders, long processingOrders, long confirmedOrders,
        long completedOrders, long cancelledOrders, BigDecimal completedAmount) {}

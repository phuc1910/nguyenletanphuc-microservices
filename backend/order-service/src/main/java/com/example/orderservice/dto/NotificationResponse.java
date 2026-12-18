package com.example.orderservice.dto;
import java.time.LocalDateTime;
public record NotificationResponse(Long id, String type, Long customerId, Long orderId, String message,
        LocalDateTime createdAt, boolean read) {}

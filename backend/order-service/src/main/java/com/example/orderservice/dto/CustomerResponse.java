package com.example.orderservice.dto;

import jakarta.validation.constraints.*;
public record CustomerResponse(Long id, String name, String email, String phone, String address, Boolean active) {}

package com.example.customerservice.dto;

import jakarta.validation.constraints.*;

public record CustomerRequest(
        @NotBlank @Size(max = 200) String name,
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Pattern(regexp = "\\+?[0-9]{8,15}", message = "Số điện thoại phải có 8–15 chữ số") String phone,
        @NotBlank @Size(max = 500) String address,
        @NotNull Boolean active) {}

package com.example.orderservice.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record OrderRequest(
        @NotNull @Positive Long customerId,
        @NotEmpty(message = "Đơn hàng phải có sản phẩm")
        @Size(max = 1000) List<@NotNull @Valid OrderItemRequest> items,
        @NotBlank(message = "Tên người nhận không được để trống")
        @Size(max = 200) String recipientName,
        @NotBlank(message = "Số điện thoại không được để trống")
        @Size(max = 30) String recipientPhone,
        @NotBlank(message = "Địa chỉ giao hàng không được để trống")
        @Size(max = 500) String shippingAddress
) {}

package com.example.customerservice.client;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class OrderClient {
    private final RestClient restClient;
    public OrderClient(RestClient.Builder builder, @Value("${services.order.url}") String url) {
        restClient = builder.baseUrl(url).build();
    }
    public boolean hasOrders(Long customerId) {
        Boolean used = restClient.get().uri("/api/orders/customer/{id}/references", customerId)
                .retrieve().body(Boolean.class);
        if (used == null) throw new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.BAD_GATEWAY, "Không kiểm tra được dữ liệu khách hàng đang sử dụng");
        return used;
    }
}

package com.example.productservice.client;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Component
public class ReferenceClient {
    private final RestClient inventory;
    private final RestClient order;

    public ReferenceClient(RestClient.Builder builder,
            @Value("${services.inventory.url}") String inventoryUrl,
            @Value("${services.order.url}") String orderUrl) {
        inventory = builder.clone().baseUrl(inventoryUrl).build();
        order = builder.clone().baseUrl(orderUrl).build();
    }

    public boolean productIsUsed(Long id) {
        Boolean stock = inventory.get().uri("/api/inventory/product/{id}/references", id)
                .retrieve().body(Boolean.class);
        if (stock == null) throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Không kiểm tra được dữ liệu kho");
        if (stock) return true;
        Boolean used = order.get().uri("/api/orders/product/{id}/references", id)
                .retrieve().body(Boolean.class);
        if (used == null) throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Không kiểm tra được dữ liệu đơn/giỏ hàng");
        return used;
    }
}

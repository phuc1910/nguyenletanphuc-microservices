package com.example.orderservice.client;

import com.example.orderservice.dto.ProductResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class ProductClient {
    private final RestClient restClient;

    public ProductClient(RestClient.Builder builder,
                         @Value("${services.product.url}") String url) {
        this.restClient = builder.baseUrl(url).build();
    }

    public ProductResponse getById(Long id) {
        ProductResponse product = restClient.get()
                .uri("/api/products/{id}", id)
                .retrieve()
                .body(ProductResponse.class);
        if (product == null || !id.equals(product.id()) || product.price() == null || product.price().signum() <= 0)
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_GATEWAY,
                    "Product Service trả dữ liệu không hợp lệ");
        return product;
    }
}

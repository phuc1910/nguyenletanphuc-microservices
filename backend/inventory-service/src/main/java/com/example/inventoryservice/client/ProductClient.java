package com.example.inventoryservice.client;

import com.example.inventoryservice.dto.ProductResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class ProductClient {
    private final RestClient restClient;
    public ProductClient(RestClient.Builder builder, @Value("${services.product.url}") String url) {
        this.restClient = builder.baseUrl(url).build();
    }
    public ProductResponse getById(Long id) {
        ProductResponse product = restClient.get().uri("/api/products/{id}", id).retrieve().body(ProductResponse.class);
        if (product == null || !id.equals(product.id()))
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_GATEWAY,
                    "Product Service trả dữ liệu không hợp lệ");
        return product;
    }
    public java.util.List<ProductResponse> getAll() {
        var products = restClient.get().uri("/api/products").retrieve()
                .body(new org.springframework.core.ParameterizedTypeReference<java.util.List<ProductResponse>>() {});
        if (products == null) throw new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.BAD_GATEWAY, "Product Service trả dữ liệu không hợp lệ");
        return products;
    }
}

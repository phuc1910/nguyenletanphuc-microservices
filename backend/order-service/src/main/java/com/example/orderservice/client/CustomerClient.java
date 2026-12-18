package com.example.orderservice.client;

import com.example.orderservice.dto.CustomerResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Component
public class CustomerClient {
    private final RestClient client;
    public CustomerClient(RestClient.Builder builder, @Value("${services.customer.url}") String url) {
        client = builder.baseUrl(url).build();
    }
    public CustomerResponse getById(Long id) {
        CustomerResponse customer = client.get().uri("/api/customers/{id}", id).retrieve().body(CustomerResponse.class);
        if (customer == null || !id.equals(customer.id()))
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Customer Service trả dữ liệu không hợp lệ");
        return customer;
    }
}

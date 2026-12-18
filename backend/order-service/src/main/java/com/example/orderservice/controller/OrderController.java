package com.example.orderservice.controller;

import com.example.orderservice.dto.*;
import com.example.orderservice.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
@org.springframework.validation.annotation.Validated
public class OrderController {
    private final OrderService service;

    public OrderController(OrderService service) {
        this.service = service;
    }

    @GetMapping
    public List<OrderResponse> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id:[0-9]+}")
    public OrderResponse getById(@PathVariable Long id) {
        return service.getResponse(id);
    }

    @GetMapping("/page")
    public PageResponse<OrderResponse> search(
            @RequestParam(defaultValue = "") @jakarta.validation.constraints.Size(max = 200) String q,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @jakarta.validation.constraints.Positive Long customerId,
            @RequestParam(defaultValue = "0") @jakarta.validation.constraints.Min(0) int page,
            @RequestParam(defaultValue = "12") @jakarta.validation.constraints.Min(1) @jakarta.validation.constraints.Max(100) int size) {
        return service.search(q, status, customerId, page, size);
    }

    @GetMapping("/summary")
    public OrderSummaryResponse summary() { return service.getSummary(); }

    @GetMapping("/best-selling-products")
    public List<BestSellingProductResponse> bestSellingProducts() { return service.getBestSellingProducts(); }

    @GetMapping("/customer/{id}/exists")
    public boolean hasCustomerOrders(@PathVariable Long id) { return service.hasCustomerOrders(id); }
    @GetMapping("/customer/{id}/references")
    public boolean hasCustomerReferences(@PathVariable Long id) { return service.hasCustomerReferences(id); }
    @GetMapping("/product/{id}/references")
    public boolean hasProductReferences(@PathVariable Long id) { return service.hasProductReferences(id); }

    @GetMapping("/{id}/items")
    public List<OrderItemResponse> getItems(@PathVariable Long id) { return service.getItems(id); }

    @PostMapping("/{id}/cancel")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public OrderResponse cancel(@PathVariable Long id) { return service.changeState(id, "RELEASE"); }

    @PostMapping("/{id}/complete")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public OrderResponse complete(@PathVariable Long id) { return service.changeState(id, "COMMIT"); }

    @GetMapping("/product/{id}")
    public ProductResponse getProduct(@PathVariable Long id) {
        return service.getProduct(id);
    }

    @PostMapping
    public ResponseEntity<OrderResponse> createOrder(@Valid @RequestBody OrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createOrder(request));
    }

    @PutMapping("/{id}")
    public OrderResponse update(@PathVariable Long id, @Valid @RequestBody OrderUpdateRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}

package com.example.inventoryservice.controller;

import com.example.inventoryservice.dto.*;
import com.example.inventoryservice.service.InventoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {
    private final InventoryService service;
    public InventoryController(InventoryService service) { this.service = service; }

    @GetMapping public List<InventoryResponse> getAll() { return service.getAll(); }
    @GetMapping("/product/{productId}/references")
    public boolean hasProductReferences(@PathVariable Long productId) { return service.hasProductReferences(productId); }
    @PostMapping("/import-products") public List<InventoryResponse> importProducts() { return service.importProducts(); }
    @GetMapping("/{id}") public InventoryResponse getById(@PathVariable Long id) { return service.getById(id); }
    @GetMapping("/product/{productId}")
    public InventoryResponse getByProduct(@PathVariable Long productId) { return service.getByProductId(productId); }

    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public InventoryResponse create(@Valid @RequestBody InventoryRequest request) { return service.create(request); }
    @PutMapping("/{id}")
    public InventoryResponse update(@PathVariable Long id, @Valid @RequestBody InventoryUpdateRequest request) {
        return service.update(id, request);
    }
    @PostMapping("/{id}/receipts") @ResponseStatus(HttpStatus.CREATED)
    public InventoryResponse receive(@PathVariable Long id, @Valid @RequestBody StockReceiptRequest request) {
        return service.receive(id, request);
    }
    @GetMapping("/{id}/movements")
    public List<StockMovementResponse> movements(@PathVariable Long id) { return service.getMovements(id); }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }
}

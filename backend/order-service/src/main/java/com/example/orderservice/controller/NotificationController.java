package com.example.orderservice.controller;

import com.example.orderservice.dto.NotificationResponse;
import com.example.orderservice.service.NotificationService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {
    private final NotificationService service;
    public NotificationController(NotificationService service) { this.service = service; }
    @GetMapping public List<NotificationResponse> getAll(@RequestParam(required = false) Long customerId) {
        return service.getAll(customerId);
    }
    @PatchMapping("/{id}/read")
    public NotificationResponse read(@PathVariable Long id) { return service.markRead(id); }
}

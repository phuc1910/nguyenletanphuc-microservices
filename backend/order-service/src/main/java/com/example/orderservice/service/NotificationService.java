package com.example.orderservice.service;

import com.example.orderservice.dto.NotificationResponse;
import com.example.orderservice.entity.Notification;
import com.example.orderservice.repository.NotificationRepository;
import com.example.orderservice.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class NotificationService {
    private final NotificationRepository repository;
    public NotificationService(NotificationRepository repository) { this.repository = repository; }

    @Transactional
    public void record(String eventKey, String type, Long customerId, Long orderId, String message) {
        if (repository.existsByEventKey(eventKey)) return;
        var n = new Notification();
        n.setEventKey(eventKey); n.setType(type); n.setCustomerId(customerId); n.setOrderId(orderId);
        n.setMessage(message); n.setCreatedAt(LocalDateTime.now());
        repository.save(n);
    }
    public List<NotificationResponse> getAll(Long customerId) {
        return (customerId == null ? repository.findTop100ByOrderByIdDesc()
                : repository.findTop100ByCustomerIdOrderByIdDesc(customerId)).stream().map(this::response).toList();
    }
    @Transactional
    public NotificationResponse markRead(Long id) {
        var n = repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thông báo"));
        if (n.getReadAt() == null) n.setReadAt(LocalDateTime.now());
        return response(repository.save(n));
    }
    private NotificationResponse response(Notification n) {
        return new NotificationResponse(n.getId(), n.getType(), n.getCustomerId(), n.getOrderId(),
                n.getMessage(), n.getCreatedAt(), n.getReadAt() != null);
    }
}

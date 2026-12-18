package com.example.orderservice.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.Nationalized;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
public class Notification {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, unique = true, length = 150) private String eventKey;
    @Column(nullable = false, length = 30) private String type;
    private Long customerId;
    private Long orderId;
    @Nationalized @Column(nullable = false, length = 1000) private String message;
    @Column(nullable = false) private LocalDateTime createdAt;
    private LocalDateTime readAt;
    public Long getId() { return id; }
    public void setEventKey(String v) { eventKey = v; }
    public String getType() { return type; }
    public void setType(String v) { type = v; }
    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long v) { customerId = v; }
    public Long getOrderId() { return orderId; }
    public void setOrderId(Long v) { orderId = v; }
    public String getMessage() { return message; }
    public void setMessage(String v) { message = v; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime v) { createdAt = v; }
    public LocalDateTime getReadAt() { return readAt; }
    public void setReadAt(LocalDateTime v) { readAt = v; }
}

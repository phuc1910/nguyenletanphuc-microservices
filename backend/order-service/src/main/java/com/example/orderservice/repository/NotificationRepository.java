package com.example.orderservice.repository;

import com.example.orderservice.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    boolean existsByEventKey(String eventKey);
    List<Notification> findTop100ByOrderByIdDesc();
    List<Notification> findTop100ByCustomerIdOrderByIdDesc(Long customerId);
}

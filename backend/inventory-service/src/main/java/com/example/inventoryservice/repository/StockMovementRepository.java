package com.example.inventoryservice.repository;

import com.example.inventoryservice.entity.StockMovement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StockMovementRepository extends JpaRepository<StockMovement, Long> {
    List<StockMovement> findByInventoryItemIdOrderByCreatedAtDescIdDesc(Long inventoryItemId);
    boolean existsByInventoryItemId(Long inventoryItemId);
    java.util.Optional<StockMovement> findByRequestId(String requestId);
}

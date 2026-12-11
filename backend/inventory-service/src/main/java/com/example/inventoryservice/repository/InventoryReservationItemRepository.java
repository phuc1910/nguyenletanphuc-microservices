package com.example.inventoryservice.repository;

import com.example.inventoryservice.entity.InventoryReservationItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InventoryReservationItemRepository extends JpaRepository<InventoryReservationItem, Long> {
    boolean existsByInventoryItemId(Long inventoryItemId);
}

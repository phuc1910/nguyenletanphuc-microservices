package com.example.inventoryservice.repository;

import com.example.inventoryservice.entity.InventoryReservationItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InventoryReservationItemRepository extends JpaRepository<InventoryReservationItem, Long> {
    boolean existsByInventoryItemId(Long inventoryItemId);
    @org.springframework.data.jpa.repository.Query("select d from InventoryReservationItem d where d.reservation.id = :id order by d.inventoryItem.productId")
    java.util.List<InventoryReservationItem> findReservationItems(@org.springframework.data.repository.query.Param("id") Long id);
}

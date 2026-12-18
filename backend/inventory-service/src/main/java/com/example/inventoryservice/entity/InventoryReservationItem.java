package com.example.inventoryservice.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.Check;

@Entity
@Table(name = "inventory_reservation_items",
        uniqueConstraints = @UniqueConstraint(columnNames = {"reservation_id", "inventory_item_id"}))
@Check(constraints = "quantity > 0")
public class InventoryReservationItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false)
    @JoinColumn(name = "reservation_id", nullable = false)
    private InventoryReservation reservation;
    @ManyToOne(optional = false)
    @JoinColumn(name = "inventory_item_id", nullable = false)
    private InventoryItem inventoryItem;
    @Column(nullable = false)
    private Integer quantity;

    public Long getId() { return id; }
    public InventoryItem getInventoryItem() { return inventoryItem; }
    public Integer getQuantity() { return quantity; }
    public void setReservation(InventoryReservation reservation) { this.reservation = reservation; }
    public void setInventoryItem(InventoryItem inventoryItem) { this.inventoryItem = inventoryItem; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
}

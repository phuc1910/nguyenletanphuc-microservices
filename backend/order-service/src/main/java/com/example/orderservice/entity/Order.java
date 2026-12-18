package com.example.orderservice.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.Nationalized;
import java.time.LocalDateTime;
import java.math.BigDecimal;

@Entity
@Table(name = "orders")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long customerId;

    @Nationalized @Column(length = 200) private String customerName;
    @Column(length = 254) private String customerEmail;
    @Column(length = 36) private String stockActionId;
    @Column(length = 255) private String stockActionPreviousStatus;

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String v) { customerName = v; }
    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String v) { customerEmail = v; }
    public String getStockActionId() { return stockActionId; }
    public void setStockActionId(String v) { stockActionId = v; }
    public String getStockActionPreviousStatus() { return stockActionPreviousStatus; }
    public void setStockActionPreviousStatus(String v) { stockActionPreviousStatus = v; }

    @Column(nullable = false)
    private LocalDateTime orderDate;

    @Column(nullable = false)
    private String status;

    @Column(length = 36)
    private String stockRequestId;

    @Nationalized
    @Column(length = 500)
    private String stockReason;

    public String getStockRequestId() { return stockRequestId; }
    public void setStockRequestId(String stockRequestId) { this.stockRequestId = stockRequestId; }
    public String getStockReason() { return stockReason; }
    public void setStockReason(String stockReason) { this.stockReason = stockReason; }

    @Nationalized
    @Column(length = 200)
    private String recipientName;

    @Column(length = 30)
    private String recipientPhone;

    @Nationalized
    @Column(length = 500)
    private String shippingAddress;

    public String getRecipientName() { return recipientName; }
    public void setRecipientName(String recipientName) { this.recipientName = recipientName; }
    public String getRecipientPhone() { return recipientPhone; }
    public void setRecipientPhone(String recipientPhone) { this.recipientPhone = recipientPhone; }
    public String getShippingAddress() { return shippingAddress; }
    public void setShippingAddress(String shippingAddress) { this.shippingAddress = shippingAddress; }

    @Column(nullable = false, precision = 19, scale = 2, columnDefinition = "decimal(19,2) default 0")
    private BigDecimal totalAmount = BigDecimal.ZERO;

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }

    public Order() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public LocalDateTime getOrderDate() {
        return orderDate;
    }

    public void setOrderDate(LocalDateTime orderDate) {
        this.orderDate = orderDate;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}

package com.example.orderservice.repository;

import com.example.orderservice.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    @org.springframework.data.jpa.repository.Query("select new com.example.orderservice.dto.BestSellingProductResponse(i.productId, sum(i.quantity)) "
            + "from OrderItem i where i.order.status in ('COMPLETED', 'DELIVERED') "
            + "group by i.productId order by sum(i.quantity) desc, i.productId desc")
    List<com.example.orderservice.dto.BestSellingProductResponse> findBestSelling(org.springframework.data.domain.Pageable pageable);
    boolean existsByProductId(Long productId);
    List<OrderItem> findByOrderId(Long orderId);

    void deleteByOrderId(Long orderId);
}

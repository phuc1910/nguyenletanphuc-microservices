package com.example.inventoryservice.messaging;

import com.example.inventoryservice.config.RabbitMQConfig;
import com.example.inventoryservice.dto.StockReserveRequest;
import com.example.inventoryservice.service.InventoryService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class StockRequestConsumer {
    private final InventoryService service;
    private final StockResultProducer producer;
    public StockRequestConsumer(InventoryService service, StockResultProducer producer) {
        this.service = service;
        this.producer = producer;
    }

    @RabbitListener(queues = RabbitMQConfig.RESERVE_QUEUE)
    public void receiveRequest(StockReserveRequest request) {
        if (request == null) {
            throw new org.springframework.amqp.AmqpRejectAndDontRequeueException("Yêu cầu giữ hàng rỗng");
        }
        System.out.println("Inventory Consumer - Nhận đơn #" + request.orderId());
        // reserve() đã commit khi trả về. Nếu gửi kết quả lỗi, RabbitMQ giao lại;
        // reserve() đọc kết quả đã lưu, không giữ hàng lần thứ hai.
        producer.sendResult(service.reserve(request));
    }
}

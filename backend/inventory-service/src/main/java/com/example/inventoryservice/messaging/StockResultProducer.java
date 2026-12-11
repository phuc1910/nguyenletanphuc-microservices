package com.example.inventoryservice.messaging;

import com.example.inventoryservice.config.RabbitMQConfig;
import com.example.inventoryservice.dto.StockReserveResult;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class StockResultProducer {
    private final RabbitTemplate rabbitTemplate;
    public StockResultProducer(RabbitTemplate rabbitTemplate) { this.rabbitTemplate = rabbitTemplate; }

    public void sendResult(StockReserveResult result) {
        rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE, RabbitMQConfig.RESULT_KEY, result);
        System.out.println("Inventory Producer - Đơn #" + result.orderId() + ": " + result.status());
    }
}

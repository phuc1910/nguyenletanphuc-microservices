package com.example.inventoryservice.messaging;

import com.example.inventoryservice.config.RabbitMQConfig;
import com.example.inventoryservice.dto.StockActionRequest;
import com.example.inventoryservice.service.*;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class StockActionConsumer {
    private final InventoryService inventory;
    private final org.springframework.amqp.rabbit.core.RabbitTemplate rabbit;
    public StockActionConsumer(InventoryService inventory, org.springframework.amqp.rabbit.core.RabbitTemplate rabbit) {
        this.inventory = inventory; this.rabbit = rabbit;
    }
    @RabbitListener(queues = RabbitMQConfig.ACTION_QUEUE)
    public void receive(StockActionRequest request) {
        var result = inventory.processAction(request);
        rabbit.convertAndSend(RabbitMQConfig.EXCHANGE, RabbitMQConfig.ACTION_RESULT_KEY, result);
    }
}

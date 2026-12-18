package com.example.inventoryservice.messaging;

import com.example.inventoryservice.config.RabbitMQConfig;
import com.example.inventoryservice.dto.StockReceiptEvent;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.*;

@Component
public class StockReceiptProducer {
    private final RabbitTemplate rabbit;
    public StockReceiptProducer(RabbitTemplate rabbit) { this.rabbit = rabbit; }
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void send(StockReceiptEvent event) {
        rabbit.convertAndSend(RabbitMQConfig.EXCHANGE, RabbitMQConfig.RECEIPT_KEY, event);
    }
}

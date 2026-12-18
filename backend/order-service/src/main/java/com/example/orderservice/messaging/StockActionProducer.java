package com.example.orderservice.messaging;

import com.example.orderservice.config.RabbitMQConfig;
import com.example.orderservice.dto.StockActionRequest;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.*;

@Component
public class StockActionProducer {
    private final RabbitTemplate rabbit;
    public StockActionProducer(RabbitTemplate rabbit) { this.rabbit = rabbit; }
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void send(StockActionRequest request) {
        rabbit.convertAndSend(RabbitMQConfig.EXCHANGE, RabbitMQConfig.ACTION_KEY, request);
    }
}

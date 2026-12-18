package com.example.orderservice.messaging;

import com.example.orderservice.config.RabbitMQConfig;
import com.example.orderservice.dto.StockActionResult;
import com.example.orderservice.service.OrderService;
import jakarta.validation.Validator;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class StockActionResultConsumer {
    private final OrderService service;
    private final Validator validator;
    public StockActionResultConsumer(OrderService service, Validator validator) {
        this.service = service; this.validator = validator;
    }
    @RabbitListener(queues = RabbitMQConfig.ACTION_RESULT_QUEUE)
    public void receive(StockActionResult result) {
        if (result == null || !validator.validate(result).isEmpty())
            throw new AmqpRejectAndDontRequeueException("Kết quả xử lý kho không hợp lệ");
        service.applyStockActionResult(result);
    }
}

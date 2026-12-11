package com.example.orderservice.messaging;

import com.example.orderservice.config.RabbitMQConfig;
import com.example.orderservice.dto.StockReserveResult;
import com.example.orderservice.service.OrderService;
import jakarta.validation.Validator;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class StockResultConsumer {
    private final OrderService orderService;
    private final Validator validator;

    public StockResultConsumer(OrderService orderService, Validator validator) {
        this.orderService = orderService;
        this.validator = validator;
    }

    @RabbitListener(queues = RabbitMQConfig.RESULT_QUEUE)
    public void receiveResult(StockReserveResult result) {
        if (result == null || !validator.validate(result).isEmpty()) {
            throw new AmqpRejectAndDontRequeueException("Kết quả giữ hàng không hợp lệ");
        }
        orderService.applyStockResult(result);
    }
}

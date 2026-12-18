package com.example.orderservice.messaging;

import com.example.orderservice.config.RabbitMQConfig;
import com.example.orderservice.dto.StockReceiptEvent;
import com.example.orderservice.service.NotificationService;
import jakarta.validation.Validator;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class StockReceiptConsumer {
    private final NotificationService notifications;
    private final Validator validator;
    public StockReceiptConsumer(NotificationService notifications, Validator validator) {
        this.notifications = notifications; this.validator = validator;
    }
    @RabbitListener(queues = RabbitMQConfig.RECEIPT_QUEUE)
    public void receive(StockReceiptEvent event) {
        if (event == null || !validator.validate(event).isEmpty())
            throw new AmqpRejectAndDontRequeueException("Sự kiện nhập kho không hợp lệ");
        notifications.record("receipt:" + event.eventId(), "INVENTORY", null, null,
                "Đã nhập " + event.quantity() + " sản phẩm #" + event.productId()
                        + "; tồn thực tế: " + event.onHand());
    }
}

package com.example.orderservice.messaging;

import com.example.orderservice.config.RabbitMQConfig;
import com.example.orderservice.dto.EmailMessage;
import com.example.orderservice.service.EmailService;
import jakarta.validation.Validator;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.*;
import org.springframework.stereotype.Component;

@Component
@RabbitListener(queues = RabbitMQConfig.QUEUE_NAME)
public class EmailConsumer {
    private final EmailService emailService;
    private final Validator validator;

    public EmailConsumer(EmailService emailService, Validator validator) {
        this.emailService = emailService;
        this.validator = validator;
    }

    @RabbitHandler
    public void receiveMessage(String message) throws InterruptedException {
        System.out.println("Consumer - Nhận Message: " + message);
        sendEmail();
    }

    @RabbitHandler
    public void receiveMessage(EmailMessage message) throws InterruptedException {
        if (!validator.validate(message).isEmpty()) {
            throw new AmqpRejectAndDontRequeueException("Email JSON không hợp lệ");
        }
        System.out.println("Consumer - Đơn #" + message.orderId()
                + ", email: " + message.email() + ", nội dung: " + message.content());
        sendEmail();
    }

    private void sendEmail() throws InterruptedException {
        System.out.println("Consumer Thread: " + Thread.currentThread().getName());
        emailService.sendEmail();
    }
}

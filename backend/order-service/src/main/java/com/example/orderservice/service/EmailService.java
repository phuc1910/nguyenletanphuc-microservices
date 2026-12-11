package com.example.orderservice.service;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
// @Async // Phần A; comment khi chuyển sang RabbitMQ ở phần C.
public class EmailService {

    public void sendEmail() throws InterruptedException {
        System.out.println("Bắt đầu gửi mail");
        System.out.println("Email Thread: " + Thread.currentThread().getName());
        Thread.sleep(5000);
        System.out.println("Gửi Email thành công");
    }
}

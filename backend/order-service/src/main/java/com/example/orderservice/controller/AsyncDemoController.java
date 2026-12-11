package com.example.orderservice.controller;

import com.example.orderservice.messaging.EmailProducer;
import com.example.orderservice.dto.EmailMessage;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/demo")
public class AsyncDemoController {

    private final EmailProducer emailProducer;

    public AsyncDemoController(EmailProducer emailProducer) {
        this.emailProducer = emailProducer;
    }

    @PostMapping(value = "/order", consumes = "application/json")
    public String createOrderJson(@Valid @RequestBody EmailMessage message) throws InterruptedException {
        simulateOrder();
        emailProducer.sendMessage(message);
        System.out.println("Trả Response cho Client");
        return "Đặt hàng thành công";
    }

    @PostMapping(value = "/order", consumes = "!application/json")
    public String createOrder() throws InterruptedException {
        simulateOrder();
        // emailService.sendEmail(); // Giữ lại lời gọi của phần A theo đề Lab.
        emailProducer.sendMessage("Gửi Email xác nhận đơn hàng");
        System.out.println("Trả Response cho Client");
        return "Đặt hàng thành công";
    }

    private void simulateOrder() throws InterruptedException {
        System.out.println("Bắt đầu đặt hàng");
        System.out.println("Request Thread: " + Thread.currentThread().getName());
        Thread.sleep(1000);
        System.out.println("Lưu đơn hàng thành công");
    }
}

package com.example.orderservice.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {
    public static final String QUEUE_NAME = "email.queue";
    public static final String ACTION_QUEUE = "inventory.actions";
    public static final String ACTION_RESULT_QUEUE = "order.stock-action-result";
    public static final String RECEIPT_QUEUE = "order.stock-receipts";
    public static final String ACTION_KEY = "stock.action.requested";
    public static final String ACTION_RESULT_KEY = "stock.action.completed";
    public static final String RECEIPT_KEY = "stock.receipt.completed";
    public static final String EXCHANGE = "sales.events";
    public static final String RESERVE_QUEUE = "inventory.reserve";
    public static final String RESULT_QUEUE = "order.stock-result";
    public static final String RESERVE_KEY = "stock.reserve.requested";
    public static final String RESULT_KEY = "stock.reserve.completed";

    @Bean
    public Queue emailQueue() { return new Queue(QUEUE_NAME, true); }

    @Bean
    public TopicExchange salesExchange() { return new TopicExchange(EXCHANGE, true, false); }

    @Bean
    public Queue stockReserveQueue() { return new Queue(RESERVE_QUEUE, true); }

    @Bean
    public Queue stockResultQueue() { return new Queue(RESULT_QUEUE, true); }

    @Bean
    public Binding stockReserveBinding() {
        return BindingBuilder.bind(stockReserveQueue()).to(salesExchange()).with(RESERVE_KEY);
    }

    @Bean
    public Binding stockResultBinding() {
        return BindingBuilder.bind(stockResultQueue()).to(salesExchange()).with(RESULT_KEY);
    }

    @Bean public Queue stockActionQueue() { return new Queue(ACTION_QUEUE, true); }
    @Bean public Queue stockActionResultQueue() { return new Queue(ACTION_RESULT_QUEUE, true); }
    @Bean public Queue stockReceiptQueue() { return new Queue(RECEIPT_QUEUE, true); }
    @Bean public Binding stockActionBinding() {
        return BindingBuilder.bind(stockActionQueue()).to(salesExchange()).with(ACTION_KEY);
    }
    @Bean public Binding stockActionResultBinding() {
        return BindingBuilder.bind(stockActionResultQueue()).to(salesExchange()).with(ACTION_RESULT_KEY);
    }
    @Bean public Binding stockReceiptBinding() {
        return BindingBuilder.bind(stockReceiptQueue()).to(salesExchange()).with(RECEIPT_KEY);
    }

    @Bean
    public MessageConverter messageConverter() {
        return new JacksonJsonMessageConverter("com.example.orderservice.dto");
    }
}

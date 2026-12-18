-- MySQL / Laragon. Dữ liệu tài khoản giả lập cho Lab 5.
CREATE DATABASE IF NOT EXISTS customer_db CHARACTER SET utf8mb4;
USE customer_db;
CREATE TABLE IF NOT EXISTS customers (
    id bigint NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name varchar(200) NOT NULL,
    email varchar(254) NOT NULL UNIQUE,
    phone varchar(30) NOT NULL,
    address varchar(500) NOT NULL,
    active boolean NOT NULL DEFAULT true
);
INSERT INTO customers (id, name, email, phone, address, active)
SELECT 1, 'Khách hàng Lab 5', 'khach@example.com', '0900000000', 'TP.HCM', true
WHERE NOT EXISTS (SELECT 1 FROM customers WHERE id = 1)
  AND NOT EXISTS (SELECT 1 FROM customers WHERE email = 'khach@example.com');

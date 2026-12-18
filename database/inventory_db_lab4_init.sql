-- MySQL / Laragon: khởi tạo Database Inventory.
-- Lab 5: không SELECT trực tiếp product_db của Product Service.
CREATE DATABASE IF NOT EXISTS inventory_db CHARACTER SET utf8mb4;
USE inventory_db;
-- Chạy Inventory Service để tạo/cập nhật bảng bằng Hibernate.
-- Tại Admin > Quản lý kho, bấm "Khởi tạo tồn từ sản phẩm".
-- Chức năng gọi Product REST API, chỉ thêm dòng kho chưa có, không ghi đè tồn hiện tại.
-- API tương ứng: POST http://localhost:8083/api/inventory/import-products

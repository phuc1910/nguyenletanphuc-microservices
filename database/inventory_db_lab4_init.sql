-- MySQL / Laragon. Chạy Inventory Service một lần để Hibernate tạo bảng trước.
-- Khởi tạo một lần từ tồn Lab 3; không ghi đè các dòng kho đã tồn tại.
SET NAMES utf8mb4;
USE inventory_db;
START TRANSACTION;

INSERT INTO inventory_items (product_id, on_hand, reserved)
SELECT p.id, p.quantity, 0
FROM product_db.products p
WHERE p.quantity >= 0
  AND NOT EXISTS (SELECT 1 FROM inventory_items i WHERE i.product_id = p.id);

INSERT INTO stock_movements (inventory_item_id, movement_type, quantity, created_at)
SELECT i.id, 'INITIAL', i.on_hand, CURRENT_TIMESTAMP
FROM inventory_items i
WHERE i.on_hand > 0 AND i.reserved = 0
  AND NOT EXISTS (SELECT 1 FROM stock_movements m WHERE m.inventory_item_id = i.id);

COMMIT;
-- Sau khi chuyển, Inventory là nguồn tồn kho. products.quantity được giữ cho dữ liệu cũ.

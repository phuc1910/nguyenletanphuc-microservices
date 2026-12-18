-- Tài khoản khách giả lập tập trung của Lab 5, không phải xác thực thật.
INSERT INTO customers (id, name, email, phone, address, active)
SELECT 1, 'Khách hàng Lab 5', 'khach@example.com', '0900000000', 'TP.HCM', true
WHERE NOT EXISTS (SELECT 1 FROM customers WHERE id = 1)
  AND NOT EXISTS (SELECT 1 FROM customers WHERE email = 'khach@example.com');

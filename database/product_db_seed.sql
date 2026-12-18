-- Retail catalog with specific product models.
-- Prices and quantities below are initial project values, not verified market prices or actual stock.
SET NAMES utf8mb4;
USE product_db;
START TRANSACTION;

INSERT INTO categories (name, description)
SELECT 'Bàn phím', 'Bàn phím dùng cho máy tính để bàn và máy tính xách tay.' WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Bàn phím');
UPDATE categories SET description = 'Bàn phím dùng cho máy tính để bàn và máy tính xách tay.' WHERE name = 'Bàn phím' AND (description LIKE '%Lab 03%' OR description IS NULL OR description = '');

INSERT INTO categories (name, description)
SELECT 'Chuột', 'Chuột máy tính có dây và không dây.' WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Chuột');
UPDATE categories SET description = 'Chuột máy tính có dây và không dây.' WHERE name = 'Chuột' AND (description LIKE '%Lab 03%' OR description IS NULL OR description = '');

INSERT INTO categories (name, description)
SELECT 'Màn hình', 'Màn hình máy tính phục vụ làm việc và giải trí.' WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Màn hình');
UPDATE categories SET description = 'Màn hình máy tính phục vụ làm việc và giải trí.' WHERE name = 'Màn hình' AND (description LIKE '%Lab 03%' OR description IS NULL OR description = '');

INSERT INTO categories (name, description)
SELECT 'Thiết bị lưu trữ', 'Ổ SSD, USB và thẻ nhớ.' WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Thiết bị lưu trữ');
UPDATE categories SET description = 'Ổ SSD, USB và thẻ nhớ.' WHERE name = 'Thiết bị lưu trữ' AND (description LIKE '%Lab 03%' OR description IS NULL OR description = '');

INSERT INTO categories (name, description)
SELECT 'Phụ kiện công nghệ', 'Bộ chia USB và phụ kiện kết nối máy tính.' WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Phụ kiện công nghệ');
UPDATE categories SET description = 'Bộ chia USB và phụ kiện kết nối máy tính.' WHERE name = 'Phụ kiện công nghệ' AND (description LIKE '%Lab 03%' OR description IS NULL OR description = '');

INSERT INTO brands (name, description)
SELECT 'Logitech', 'Thiết bị ngoại vi máy tính Logitech.' WHERE NOT EXISTS (SELECT 1 FROM brands WHERE name = 'Logitech');
UPDATE brands SET description = 'Thiết bị ngoại vi máy tính Logitech.' WHERE name = 'Logitech' AND (description LIKE '%Lab 03%' OR description IS NULL OR description = '');

INSERT INTO brands (name, description)
SELECT 'Dell', 'Máy tính, màn hình và thiết bị ngoại vi Dell.' WHERE NOT EXISTS (SELECT 1 FROM brands WHERE name = 'Dell');
UPDATE brands SET description = 'Máy tính, màn hình và thiết bị ngoại vi Dell.' WHERE name = 'Dell' AND (description LIKE '%Lab 03%' OR description IS NULL OR description = '');

INSERT INTO brands (name, description)
SELECT 'Samsung', 'Thiết bị điện tử và thiết bị lưu trữ Samsung.' WHERE NOT EXISTS (SELECT 1 FROM brands WHERE name = 'Samsung');
UPDATE brands SET description = 'Thiết bị điện tử và thiết bị lưu trữ Samsung.' WHERE name = 'Samsung' AND (description LIKE '%Lab 03%' OR description IS NULL OR description = '');

INSERT INTO brands (name, description)
SELECT 'Kingston', 'Bộ nhớ và thiết bị lưu trữ Kingston.' WHERE NOT EXISTS (SELECT 1 FROM brands WHERE name = 'Kingston');
UPDATE brands SET description = 'Bộ nhớ và thiết bị lưu trữ Kingston.' WHERE name = 'Kingston' AND (description LIKE '%Lab 03%' OR description IS NULL OR description = '');

INSERT INTO brands (name, description)
SELECT 'ASUS', 'Máy tính, màn hình và thiết bị ngoại vi ASUS.' WHERE NOT EXISTS (SELECT 1 FROM brands WHERE name = 'ASUS');
UPDATE brands SET description = 'Máy tính, màn hình và thiết bị ngoại vi ASUS.' WHERE name = 'ASUS' AND (description LIKE '%Lab 03%' OR description IS NULL OR description = '');

INSERT INTO brands (name, description)
SELECT 'TP-Link', 'Thiết bị mạng và phụ kiện kết nối TP-Link.' WHERE NOT EXISTS (SELECT 1 FROM brands WHERE name = 'TP-Link');
UPDATE brands SET description = 'Thiết bị mạng và phụ kiện kết nối TP-Link.' WHERE name = 'TP-Link' AND (description LIKE '%Lab 03%' OR description IS NULL OR description = '');

UPDATE products p JOIN categories c ON c.name = 'Bàn phím' JOIN brands b ON b.name = 'Logitech'
SET p.name = 'Bàn phím Logitech K120', p.category_id = c.id, p.brand_id = b.id
WHERE p.name = 'Bàn phím mẫu A';

UPDATE products p JOIN categories c ON c.name = 'Chuột' JOIN brands b ON b.name = 'Logitech'
SET p.name = 'Chuột không dây Logitech M185', p.category_id = c.id, p.brand_id = b.id
WHERE p.name = 'Chuột không dây mẫu B';

UPDATE products p JOIN categories c ON c.name = 'Màn hình' JOIN brands b ON b.name = 'Dell'
SET p.name = 'Màn hình Dell P2422H 23.8 inch', p.category_id = c.id, p.brand_id = b.id
WHERE p.name = 'Màn hình 24 inch mẫu C';

UPDATE products p JOIN categories c ON c.name = 'Thiết bị lưu trữ' JOIN brands b ON b.name = 'Kingston'
SET p.name = 'Ổ SSD Kingston NV2 500GB NVMe PCIe 4.0', p.category_id = c.id, p.brand_id = b.id
WHERE p.name = 'Ổ SSD 500GB mẫu D';

UPDATE products p JOIN categories c ON c.name = 'Thiết bị lưu trữ' JOIN brands b ON b.name = 'Kingston'
SET p.name = 'USB Kingston DataTraveler Exodia 64GB USB 3.2', p.category_id = c.id, p.brand_id = b.id
WHERE p.name = 'USB 64GB mẫu E';

UPDATE products p JOIN categories c ON c.name = 'Màn hình' JOIN brands b ON b.name = 'ASUS'
SET p.name = 'Màn hình ASUS VA27EHE 27 inch', p.category_id = c.id, p.brand_id = b.id
WHERE p.name = 'Màn hình 27 inch mẫu F';

UPDATE products p JOIN categories c ON c.name = 'Bàn phím' JOIN brands b ON b.name = 'Dell'
SET p.name = 'Bàn phím Dell KB216', p.category_id = c.id, p.brand_id = b.id
WHERE p.name = 'Bàn phím văn phòng mẫu G';

UPDATE products p JOIN categories c ON c.name = 'Chuột' JOIN brands b ON b.name = 'ASUS'
SET p.name = 'Chuột gaming ASUS ROG Gladius III có dây', p.category_id = c.id, p.brand_id = b.id
WHERE p.name = 'Chuột có dây mẫu H';

UPDATE products p JOIN categories c ON c.name = 'Thiết bị lưu trữ' JOIN brands b ON b.name = 'Samsung'
SET p.name = 'Thẻ nhớ Samsung EVO Plus microSD 128GB', p.category_id = c.id, p.brand_id = b.id
WHERE p.name = 'Thẻ nhớ 128GB mẫu I';

UPDATE products p JOIN categories c ON c.name = 'Phụ kiện công nghệ' JOIN brands b ON b.name = 'TP-Link'
SET p.name = 'Bộ chia TP-Link UH400 USB 3.0 4 cổng', p.category_id = c.id, p.brand_id = b.id
WHERE p.name = 'Bộ chia USB mẫu J';

INSERT INTO products (name, price, quantity, category_id, brand_id)
SELECT 'Bàn phím Logitech K120', 300000, 10, c.id, b.id FROM categories c CROSS JOIN brands b
WHERE c.name = 'Bàn phím' AND b.name = 'Logitech'
AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Bàn phím Logitech K120') LIMIT 1;

INSERT INTO products (name, price, quantity, category_id, brand_id)
SELECT 'Chuột không dây Logitech M185', 250000, 5, c.id, b.id FROM categories c CROSS JOIN brands b
WHERE c.name = 'Chuột' AND b.name = 'Logitech'
AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Chuột không dây Logitech M185') LIMIT 1;

INSERT INTO products (name, price, quantity, category_id, brand_id)
SELECT 'Màn hình Dell P2422H 23.8 inch', 3500000, 12, c.id, b.id FROM categories c CROSS JOIN brands b
WHERE c.name = 'Màn hình' AND b.name = 'Dell'
AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Màn hình Dell P2422H 23.8 inch') LIMIT 1;

INSERT INTO products (name, price, quantity, category_id, brand_id)
SELECT 'Ổ SSD Kingston NV2 500GB NVMe PCIe 4.0', 950000, 15, c.id, b.id FROM categories c CROSS JOIN brands b
WHERE c.name = 'Thiết bị lưu trữ' AND b.name = 'Kingston'
AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Ổ SSD Kingston NV2 500GB NVMe PCIe 4.0') LIMIT 1;

INSERT INTO products (name, price, quantity, category_id, brand_id)
SELECT 'USB Kingston DataTraveler Exodia 64GB USB 3.2', 180000, 30, c.id, b.id FROM categories c CROSS JOIN brands b
WHERE c.name = 'Thiết bị lưu trữ' AND b.name = 'Kingston'
AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'USB Kingston DataTraveler Exodia 64GB USB 3.2') LIMIT 1;

INSERT INTO products (name, price, quantity, category_id, brand_id)
SELECT 'Màn hình ASUS VA27EHE 27 inch', 4500000, 8, c.id, b.id FROM categories c CROSS JOIN brands b
WHERE c.name = 'Màn hình' AND b.name = 'ASUS'
AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Màn hình ASUS VA27EHE 27 inch') LIMIT 1;

INSERT INTO products (name, price, quantity, category_id, brand_id)
SELECT 'Bàn phím Dell KB216', 450000, 20, c.id, b.id FROM categories c CROSS JOIN brands b
WHERE c.name = 'Bàn phím' AND b.name = 'Dell'
AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Bàn phím Dell KB216') LIMIT 1;

INSERT INTO products (name, price, quantity, category_id, brand_id)
SELECT 'Chuột gaming ASUS ROG Gladius III có dây', 150000, 25, c.id, b.id FROM categories c CROSS JOIN brands b
WHERE c.name = 'Chuột' AND b.name = 'ASUS'
AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Chuột gaming ASUS ROG Gladius III có dây') LIMIT 1;

INSERT INTO products (name, price, quantity, category_id, brand_id)
SELECT 'Thẻ nhớ Samsung EVO Plus microSD 128GB', 350000, 18, c.id, b.id FROM categories c CROSS JOIN brands b
WHERE c.name = 'Thiết bị lưu trữ' AND b.name = 'Samsung'
AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Thẻ nhớ Samsung EVO Plus microSD 128GB') LIMIT 1;

INSERT INTO products (name, price, quantity, category_id, brand_id)
SELECT 'Bộ chia TP-Link UH400 USB 3.0 4 cổng', 290000, 16, c.id, b.id FROM categories c CROSS JOIN brands b
WHERE c.name = 'Phụ kiện công nghệ' AND b.name = 'TP-Link'
AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Bộ chia TP-Link UH400 USB 3.0 4 cổng') LIMIT 1;

-- Preserve existing images; restore original images only for products with no image.
INSERT INTO product_images (product_id, image_url)
SELECT p.id, 'https://placehold.co/600x400?text=Technology+1' FROM products p
WHERE p.name = 'Bàn phím Logitech K120'
AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id);

INSERT INTO product_images (product_id, image_url)
SELECT p.id, 'https://placehold.co/600x400?text=Technology+2' FROM products p
WHERE p.name = 'Chuột không dây Logitech M185'
AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id);

INSERT INTO product_images (product_id, image_url)
SELECT p.id, 'https://placehold.co/600x400?text=Technology+3' FROM products p
WHERE p.name = 'Màn hình Dell P2422H 23.8 inch'
AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id);

INSERT INTO product_images (product_id, image_url)
SELECT p.id, 'https://placehold.co/600x400?text=Technology+4' FROM products p
WHERE p.name = 'Ổ SSD Kingston NV2 500GB NVMe PCIe 4.0'
AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id);

INSERT INTO product_images (product_id, image_url)
SELECT p.id, 'https://placehold.co/600x400?text=Technology+5' FROM products p
WHERE p.name = 'USB Kingston DataTraveler Exodia 64GB USB 3.2'
AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id);

INSERT INTO product_images (product_id, image_url)
SELECT p.id, 'https://placehold.co/600x400?text=Technology+6' FROM products p
WHERE p.name = 'Màn hình ASUS VA27EHE 27 inch'
AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id);

INSERT INTO product_images (product_id, image_url)
SELECT p.id, 'https://placehold.co/600x400?text=Technology+7' FROM products p
WHERE p.name = 'Bàn phím Dell KB216'
AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id);

INSERT INTO product_images (product_id, image_url)
SELECT p.id, 'https://placehold.co/600x400?text=Technology+8' FROM products p
WHERE p.name = 'Chuột gaming ASUS ROG Gladius III có dây'
AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id);

INSERT INTO product_images (product_id, image_url)
SELECT p.id, 'https://placehold.co/600x400?text=Technology+9' FROM products p
WHERE p.name = 'Thẻ nhớ Samsung EVO Plus microSD 128GB'
AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id);

INSERT INTO product_images (product_id, image_url)
SELECT p.id, 'https://placehold.co/600x400?text=Technology+10' FROM products p
WHERE p.name = 'Bộ chia TP-Link UH400 USB 3.0 4 cổng'
AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id);

COMMIT;

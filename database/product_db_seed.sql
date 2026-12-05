-- Lab 03 demo data: technology retail website. Prices are test fixtures.
-- Add missing records by name; preserve existing IDs, products and old orders.
SET NAMES utf8mb4;
USE product_db;

INSERT INTO categories (name, description)
SELECT 'Bàn phím', 'Du lieu mau Lab 03 - thiet bi cong nghe'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Bàn phím');

INSERT INTO categories (name, description)
SELECT 'Chuột', 'Du lieu mau Lab 03 - thiet bi cong nghe'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Chuột');

INSERT INTO categories (name, description)
SELECT 'Màn hình', 'Du lieu mau Lab 03 - thiet bi cong nghe'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Màn hình');

INSERT INTO categories (name, description)
SELECT 'Thiết bị lưu trữ', 'Du lieu mau Lab 03 - thiet bi cong nghe'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Thiết bị lưu trữ');

INSERT INTO categories (name, description)
SELECT 'Phụ kiện công nghệ', 'Du lieu mau Lab 03 - thiet bi cong nghe'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Phụ kiện công nghệ');

INSERT INTO brands (name, description)
SELECT 'Logitech', 'Du lieu mau Lab 03 - thiet bi cong nghe'
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE name = 'Logitech');

INSERT INTO brands (name, description)
SELECT 'Dell', 'Du lieu mau Lab 03 - thiet bi cong nghe'
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE name = 'Dell');

INSERT INTO brands (name, description)
SELECT 'Samsung', 'Du lieu mau Lab 03 - thiet bi cong nghe'
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE name = 'Samsung');

INSERT INTO brands (name, description)
SELECT 'Kingston', 'Du lieu mau Lab 03 - thiet bi cong nghe'
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE name = 'Kingston');

INSERT INTO brands (name, description)
SELECT 'ASUS', 'Du lieu mau Lab 03 - thiet bi cong nghe'
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE name = 'ASUS');

INSERT INTO products (name, price, quantity, category_id, brand_id)
SELECT 'Bàn phím mẫu A', 300000, 10, c.id, b.id
FROM categories c CROSS JOIN brands b
WHERE c.name = 'Bàn phím' AND b.name = 'Logitech'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Bàn phím mẫu A')
LIMIT 1;

INSERT INTO product_images (product_id, image_url)
SELECT p.id, 'https://placehold.co/600x400?text=Technology+1' FROM products p
WHERE p.name = 'Bàn phím mẫu A'
  AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id AND i.image_url = 'https://placehold.co/600x400?text=Technology+1')
LIMIT 1;

INSERT INTO products (name, price, quantity, category_id, brand_id)
SELECT 'Chuột không dây mẫu B', 250000, 5, c.id, b.id
FROM categories c CROSS JOIN brands b
WHERE c.name = 'Chuột' AND b.name = 'Logitech'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Chuột không dây mẫu B')
LIMIT 1;

INSERT INTO product_images (product_id, image_url)
SELECT p.id, 'https://placehold.co/600x400?text=Technology+2' FROM products p
WHERE p.name = 'Chuột không dây mẫu B'
  AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id AND i.image_url = 'https://placehold.co/600x400?text=Technology+2')
LIMIT 1;

INSERT INTO products (name, price, quantity, category_id, brand_id)
SELECT 'Màn hình 24 inch mẫu C', 3500000, 12, c.id, b.id
FROM categories c CROSS JOIN brands b
WHERE c.name = 'Màn hình' AND b.name = 'Dell'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Màn hình 24 inch mẫu C')
LIMIT 1;

INSERT INTO product_images (product_id, image_url)
SELECT p.id, 'https://placehold.co/600x400?text=Technology+3' FROM products p
WHERE p.name = 'Màn hình 24 inch mẫu C'
  AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id AND i.image_url = 'https://placehold.co/600x400?text=Technology+3')
LIMIT 1;

INSERT INTO products (name, price, quantity, category_id, brand_id)
SELECT 'Ổ SSD 500GB mẫu D', 950000, 15, c.id, b.id
FROM categories c CROSS JOIN brands b
WHERE c.name = 'Thiết bị lưu trữ' AND b.name = 'Kingston'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Ổ SSD 500GB mẫu D')
LIMIT 1;

INSERT INTO product_images (product_id, image_url)
SELECT p.id, 'https://placehold.co/600x400?text=Technology+4' FROM products p
WHERE p.name = 'Ổ SSD 500GB mẫu D'
  AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id AND i.image_url = 'https://placehold.co/600x400?text=Technology+4')
LIMIT 1;

INSERT INTO products (name, price, quantity, category_id, brand_id)
SELECT 'USB 64GB mẫu E', 180000, 30, c.id, b.id
FROM categories c CROSS JOIN brands b
WHERE c.name = 'Thiết bị lưu trữ' AND b.name = 'Kingston'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'USB 64GB mẫu E')
LIMIT 1;

INSERT INTO product_images (product_id, image_url)
SELECT p.id, 'https://placehold.co/600x400?text=Technology+5' FROM products p
WHERE p.name = 'USB 64GB mẫu E'
  AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id AND i.image_url = 'https://placehold.co/600x400?text=Technology+5')
LIMIT 1;

INSERT INTO products (name, price, quantity, category_id, brand_id)
SELECT 'Màn hình 27 inch mẫu F', 4500000, 8, c.id, b.id
FROM categories c CROSS JOIN brands b
WHERE c.name = 'Màn hình' AND b.name = 'ASUS'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Màn hình 27 inch mẫu F')
LIMIT 1;

INSERT INTO product_images (product_id, image_url)
SELECT p.id, 'https://placehold.co/600x400?text=Technology+6' FROM products p
WHERE p.name = 'Màn hình 27 inch mẫu F'
  AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id AND i.image_url = 'https://placehold.co/600x400?text=Technology+6')
LIMIT 1;

INSERT INTO products (name, price, quantity, category_id, brand_id)
SELECT 'Bàn phím văn phòng mẫu G', 450000, 20, c.id, b.id
FROM categories c CROSS JOIN brands b
WHERE c.name = 'Bàn phím' AND b.name = 'Dell'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Bàn phím văn phòng mẫu G')
LIMIT 1;

INSERT INTO product_images (product_id, image_url)
SELECT p.id, 'https://placehold.co/600x400?text=Technology+7' FROM products p
WHERE p.name = 'Bàn phím văn phòng mẫu G'
  AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id AND i.image_url = 'https://placehold.co/600x400?text=Technology+7')
LIMIT 1;

INSERT INTO products (name, price, quantity, category_id, brand_id)
SELECT 'Chuột có dây mẫu H', 150000, 25, c.id, b.id
FROM categories c CROSS JOIN brands b
WHERE c.name = 'Chuột' AND b.name = 'ASUS'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Chuột có dây mẫu H')
LIMIT 1;

INSERT INTO product_images (product_id, image_url)
SELECT p.id, 'https://placehold.co/600x400?text=Technology+8' FROM products p
WHERE p.name = 'Chuột có dây mẫu H'
  AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id AND i.image_url = 'https://placehold.co/600x400?text=Technology+8')
LIMIT 1;

INSERT INTO products (name, price, quantity, category_id, brand_id)
SELECT 'Thẻ nhớ 128GB mẫu I', 350000, 18, c.id, b.id
FROM categories c CROSS JOIN brands b
WHERE c.name = 'Thiết bị lưu trữ' AND b.name = 'Samsung'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Thẻ nhớ 128GB mẫu I')
LIMIT 1;

INSERT INTO product_images (product_id, image_url)
SELECT p.id, 'https://placehold.co/600x400?text=Technology+9' FROM products p
WHERE p.name = 'Thẻ nhớ 128GB mẫu I'
  AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id AND i.image_url = 'https://placehold.co/600x400?text=Technology+9')
LIMIT 1;

INSERT INTO products (name, price, quantity, category_id, brand_id)
SELECT 'Bộ chia USB mẫu J', 290000, 16, c.id, b.id
FROM categories c CROSS JOIN brands b
WHERE c.name = 'Phụ kiện công nghệ' AND b.name = 'ASUS'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Bộ chia USB mẫu J')
LIMIT 1;

INSERT INTO product_images (product_id, image_url)
SELECT p.id, 'https://placehold.co/600x400?text=Technology+10' FROM products p
WHERE p.name = 'Bộ chia USB mẫu J'
  AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id AND i.image_url = 'https://placehold.co/600x400?text=Technology+10')
LIMIT 1;

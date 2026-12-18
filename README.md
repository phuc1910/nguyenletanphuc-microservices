# LunaShop — Lab 5 Lập trình Web 3

**Sinh viên:** Nguyễn Lê Tấn Phúc — **MSSV:** 2124110108

Website quản lý bán lẻ thiết bị công nghệ, gồm trang khách hàng (Client) và quản trị (Admin).

## Công nghệ và Microservices

React, Vite, Java 21, Spring Boot, JPA, RestClient, RabbitMQ, MySQL và SQL Server.

| Service | Port | Database |
| --- | --- | --- |
| Product | 8081 | product_db — MySQL |
| Order | 8082 | order_db — SQL Server |
| Inventory | 8083 | inventory_db — MySQL |
| Customer | 8084 | customer_db — MySQL |

## Chức năng

- Client: tìm kiếm sản phẩm, giỏ hàng, đặt hàng, theo dõi đơn và thông báo.
- Admin: quản lý danh mục/cha, thương hiệu, sản phẩm/ảnh, khách hàng, đơn và kho.
- Đặt hàng: RestClient kiểm tra khách/sản phẩm; RabbitMQ xử lý giữ tồn và trả kết quả.
- Nhập hàng: RestClient kiểm tra sản phẩm; RabbitMQ gửi sự kiện tạo thông báo.
- Hủy/hoàn tất đơn cập nhật tồn qua RabbitMQ. Hiện dùng tài khoản giả lập; chưa có thanh toán và dữ liệu khuyến mãi.

## Cấu trúc thư mục

```text
nguyenletanphuc-microservices/
├── backend/
│   ├── product-service/
│   ├── order-service/
│   ├── inventory-service/
│   └── customer-service/
├── database/                 # SQL khởi tạo và cập nhật
├── frontend/
│   ├── public/               # Tài nguyên tĩnh
│   ├── src/
│   │   ├── assets/           # CSS và hình ảnh
│   │   ├── components/       # Thành phần dùng lại
│   │   ├── layouts/          # Bố cục Client và Admin
│   │   ├── pages/
│   │   │   ├── client/
│   │   │   └── admin/
│   │   ├── routes/           # Điều hướng
│   │   ├── services/         # Gọi API và tài khoản giả lập
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

Mỗi backend có `src/main/java/com/example/<service>/` chứa các package `controller`, `service`, `repository`, `entity`, `dto`; thêm `client`, `config`, `messaging`, `exception` theo chức năng. Cấu hình nằm tại `src/main/resources/application.properties`.

Trang Admin chia theo `products`, `categories`, `brands`, `customers`, `orders`, `inventory`, `notifications`. Các chức năng thêm/sửa dùng trang riêng, ví dụ:

```text
src/pages/admin/products/
├── page.jsx                 # Danh sách
├── create/page.jsx          # Thêm sản phẩm
└── [id]/
    ├── page.jsx             # Sửa sản phẩm
    └── images/              # Các trang thêm/sửa ảnh
```

## Chạy dự án

1. Bật MySQL, SQL Server và RabbitMQ (Management: <http://localhost:15672>).
2. Sao chép `.env.example` thành `.env` trong từng backend và frontend, điền tài khoản database. Không ghi đè `.env` đang dùng.
3. Tạo `order_db` trong SQL Server; MySQL hỗ trợ tạo database qua cấu hình JDBC. Hibernate tự tạo/cập nhật bảng. SQL khởi tạo và nâng cấp nằm trong `database/`; chạy `product_db_seed.sql` sau khi Product đã tạo bảng.
4. Mở terminal riêng trong từng thư mục `backend/*-service`, dùng Java 21 và chạy:

```powershell
.\mvnw.cmd spring-boot:run
```

5. Mở terminal tại `frontend`:

```powershell
npm ci
npm run dev
```

Client: <http://localhost:5173> — Admin: <http://localhost:5173/admin>.

Nếu kho trống, vào Admin → Quản lý kho → **Khởi tạo tồn từ sản phẩm**, sau đó nhập hàng khi cần. Các service và RabbitMQ phải cùng hoạt động để xử lý đầy đủ nghiệp vụ.

`.gitignore` loại `.env`, thư viện, build/log, báo cáo và tài liệu AI; giữ mã nguồn, SQL, cấu hình mẫu và các file cần cài/chạy dự án.

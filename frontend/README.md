# Website bán lẻ thiết bị công nghệ Lab 03

Frontend dùng React, Vite, Axios và React Router. Product Service quản lý dữ liệu sản phẩm trên MySQL; Order Service quản lý đơn hàng trên SQL Server và gọi Product Service bằng RestClient để lấy giá.

## Chạy dự án

Khởi động MySQL, SQL Server, Product Service (8081) và Order Service (8082). Khởi động lại Order Service sau khi cập nhật mã để nhận DTO và các trường đơn hàng mới.

```powershell
cd D:\nguyenletanphuc-microservices\frontend
npm install
npm run dev
```

Truy cập `http://localhost:5173`. File `.env` dùng:

```env
VITE_PRODUCT_API_URL=http://localhost:8081/api
VITE_ORDER_API_URL=http://localhost:8082/api
```

Hai backend cho phép CORS từ `http://localhost:5173`.

## Cấu trúc trang Admin

Giữ các thư mục của Lab 03: `src/components`, `src/layouts`, `src/pages`, `src/routes`, `src/services`. Trang Admin được chia theo chức năng, giống cách tổ chức page và form trong dự án JavaScript CongThuong.

| File dưới src/pages | Route | Chức năng |
| --- | --- | --- |
| `admin/page.jsx` | `/admin` | Giao diện tổng quan tĩnh |
| `admin/products/page.jsx` | `/admin/products` | Danh sách sản phẩm |
| `admin/products/create/page.jsx` | `/admin/products/create` | Form thêm sản phẩm |
| `admin/products/[id]/page.jsx` | `/admin/products/:id` | Form sửa sản phẩm và quản lý ảnh |
| `admin/products/[id]/images/create/page.jsx` | `/admin/products/:id/images/create` | Form thêm ảnh |
| `admin/products/[id]/images/[imageId]/page.jsx` | `/admin/products/:id/images/:imageId` | Form sửa ảnh |

Giữ gốc `src/pages/admin` theo yêu cầu. Bên trong `categories`, `brands`, `products` dùng `page.jsx` để liệt kê, `create/page.jsx` để thêm và `[id]/page.jsx` để sửa, theo cách đặt trang của dự án CongThuong. `orders/[id]/page.jsx` hiển thị chi tiết và form cập nhật đơn hàng. Không thêm thư mục `/edit`.

Component được chia vào `components/admin`, `components/shop`, `components/product`, `components/cart`, `components/common`. Các form riêng cho danh mục, thương hiệu và sản phẩm nằm trong `components/admin`; không còn component AdminCrud điều khiển chung danh sách, xem và form bằng mode. Import dùng alias `@/` như dự án tham chiếu, được cấu hình trong `jsconfig.json` và Vite.

Đây là cách đặt thư mục để quản lý mã; Vite không tự tạo route từ tên file. Tất cả route được khai báo trong `src/routes/AppRoutes.jsx` bằng React Router, không dùng Next.js.

Ảnh được quản lý bên trong từng sản phẩm. Các dòng đơn hàng hiển thị trong trang chi tiết đơn, không có menu quản lý chi tiết đơn riêng. Giữ bố cục header, sidebar và footer hiện có.

## Client

| Route | Chức năng |
| --- | --- |
| `/` | Trang chủ hiển thị sản phẩm |
| `/products` | Danh sách sản phẩm, chọn số lượng và thêm vào giỏ |
| `/products/:id` | Chi tiết sản phẩm |
| `/cart` | Giỏ hàng, thông tin nhận hàng và đặt hàng |
| `/order-success` | Kết quả đặt hàng do backend trả về |

Giỏ hàng nằm trong React state; tải lại toàn bộ trang sẽ mất giỏ. Tìm kiếm và biểu tượng người dùng chỉ là giao diện. Dashboard không gọi API thống kê. Lab 03 chưa triển khai đăng nhập, phân quyền, thanh toán, Inventory hoặc RabbitMQ.

## Đặt hàng

`POST http://localhost:8082/api/orders` nhận:

```json
{
  "recipientName": "Khách kiểm thử",
  "recipientPhone": "0900000000",
  "shippingAddress": "Địa chỉ nhận hàng kiểm thử",
  "items": [
    { "productId": 1, "quantity": 2 }
  ]
}
```

Thay productId bằng mã thực tế từ Product API. Request mới bắt buộc tên, điện thoại và địa chỉ nhận hàng. Client không gửi đơn giá hoặc tổng tiền. Order lấy tên, giá từ Product, lưu tên và giá đã chốt vào chi tiết đơn, tính tổng bằng BigDecimal và lưu đơn/chi tiết trong một transaction.

`customerId` cũ được giữ để tương thích dữ liệu Lab 02; đơn Client hiện dùng giá trị demo 1, không đại diện cho người dùng đã đăng nhập. Giữ tên trường `orderDate`, trạng thái tạo đơn `PENDING`; chưa thực hiện giữ kho.

## Database và dữ liệu cũ

File [order_db_lab3_update.sql](../database/order_db_lab3_update.sql) thêm các cột nullable `orders.recipient_name`, `orders.recipient_phone`, `orders.shipping_address`, `order_items.product_name`. Có thể chạy trong SQL Server trước khi khởi động backend; cấu hình Hibernate `ddl-auto=update` cũng có thể tạo các cột này.

Các cột và bản ghi cũ được giữ nguyên. Không tự điền tên sản phẩm hiện tại làm tên lịch sử của đơn cũ. Giao diện hiển thị thông tin chưa lưu khi cột mới còn null. Đơn mới lưu thông tin nhận hàng và tên/giá tại thời điểm đặt.

File [product_db_seed.sql](../database/product_db_seed.sql) chứa dữ liệu thiết bị công nghệ và giá dùng cho kiểm thử. Chạy sau khi Product Service tạo bảng. File bổ sung các bản ghi còn thiếu theo tên, không ghi đè ID hoặc xóa dữ liệu có sẵn. Các dữ liệu thời trang cũ trong database thực tế cần được rà soát riêng, không tự xóa khi chạy seed.

## Kiểm tra

```powershell
npm run lint
npm run build
```

Kiểm tra thực tế sau khi chạy cả hai backend:

1. Vào `/admin/products`, thêm sản phẩm bằng trang `/create`, lưu và kiểm tra danh sách.
2. Mở `/admin/products/{id}`, sửa thông tin, lưu và kiểm tra lại danh sách.
3. Trong sản phẩm, thêm và sửa ảnh bằng các trang form riêng.
4. Thực hiện cùng quy trình với danh mục và thương hiệu; thử dữ liệu sai để xem lỗi backend.
5. Đặt đơn trên Client có thông tin nhận hàng; kiểm tra trong `/admin/orders/:id` và các bảng `orders`, `order_items`.
6. Đổi giá hoặc tên sản phẩm sau khi đặt, kiểm tra đơn cũ vẫn giữ tên/giá đã chốt.
7. Thử số lượng 0, sản phẩm không tồn tại, dừng Product Service và kiểm tra lỗi 400/404/503. Kiểm tra database thật để xác minh rollback.

Build thành công không thay thế kiểm thử API, database và thao tác trình duyệt.

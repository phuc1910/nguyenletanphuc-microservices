import { Link, Route, Routes } from "react-router-dom";
import ClientLayout from "@/layouts/ClientLayout";
import AdminLayout from "@/layouts/AdminLayout";
import HomePage from "@/pages/client/HomePage";
import ProductListPage from "@/pages/client/ProductListPage";
import ProductDetailPage from "@/pages/client/ProductDetailPage";
import CartPage from "@/pages/client/CartPage";
import OrderSuccessPage from "@/pages/client/OrderSuccessPage";
import DashboardPage from "@/pages/admin/page";
import ProductImageCreate from "@/pages/admin/products/[id]/images/create/page";
import ProductImageEdit from "@/pages/admin/products/[id]/images/[imageId]/page";
import CategoryList from "@/pages/admin/categories/page";
import CategoryCreate from "@/pages/admin/categories/create/page";
import CategoryDetail from "@/pages/admin/categories/[id]/page";
import BrandList from "@/pages/admin/brands/page";
import BrandCreate from "@/pages/admin/brands/create/page";
import BrandDetail from "@/pages/admin/brands/[id]/page";
import ProductList from "@/pages/admin/products/page";
import ProductCreate from "@/pages/admin/products/create/page";
import ProductDetail from "@/pages/admin/products/[id]/page";
import OrderList from "@/pages/admin/orders/page";
import OrderCreate from "@/pages/admin/orders/create/page";
import OrderDetail from "@/pages/admin/orders/[id]/page";
import InventoryList from "@/pages/admin/inventory/page";
import InventoryCreate from "@/pages/admin/inventory/create/page";
import InventoryDetail from "@/pages/admin/inventory/[id]/page";
import StockReceiptPage from "@/pages/admin/inventory/[id]/receive/page";
import CustomerList from "@/pages/admin/customers/page";
import CustomerCreate from "@/pages/admin/customers/create/page";
import CustomerDetail from "@/pages/admin/customers/[id]/page";
import AdminNotifications from "@/pages/admin/notifications/page";
import ProfilePage from "@/pages/client/ProfilePage";
import MyOrdersPage from "@/pages/client/MyOrdersPage";
import NotificationsPage from "@/pages/client/NotificationsPage";

export default function AppRoutes({ cart }) {
  const count = cart.selectedProducts.reduce(
    (total, product) => total + product.quantity,
    0,
  );
  return (
    <Routes>
      <Route element={<ClientLayout count={count} />}>
        <Route path="/" element={<HomePage cart={cart} />} />
        <Route path="/products" element={<ProductListPage cart={cart} />} />
        <Route path="/products/:id" element={<ProductDetailPage cart={cart} />} />
        <Route path="/cart" element={<CartPage cart={cart} />} />
        <Route path="/order-success" element={<OrderSuccessPage />} />
        <Route path="/my-orders" element={<MyOrdersPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route
          path="*"
          element={
            <section className="content-panel">
              <h1>Không tìm thấy trang</h1>
              <Link to="/">Về trang chủ</Link>
            </section>
          }
        />
      </Route>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="categories" element={<CategoryList />} />
        <Route path="categories/create" element={<CategoryCreate />} />
        <Route path="categories/:id" element={<CategoryDetail />} />
        <Route path="brands" element={<BrandList />} />
        <Route path="brands/create" element={<BrandCreate />} />
        <Route path="brands/:id" element={<BrandDetail />} />
        <Route path="products" element={<ProductList />} />
        <Route path="products/create" element={<ProductCreate />} />
        <Route path="products/:id" element={<ProductDetail />} />
        <Route path="customers" element={<CustomerList />} />
        <Route path="customers/create" element={<CustomerCreate />} />
        <Route path="customers/:id" element={<CustomerDetail />} />
        <Route path="notifications" element={<AdminNotifications />} />
        <Route path="orders" element={<OrderList />} />
        <Route path="orders/create" element={<OrderCreate />} />
        <Route path="orders/:id" element={<OrderDetail />} />
        <Route path="inventory" element={<InventoryList />} />
        <Route path="inventory/create" element={<InventoryCreate />} />
        <Route path="inventory/:id" element={<InventoryDetail />} />
        <Route path="inventory/:id/receive" element={<StockReceiptPage />} />
        <Route path="products/:id/images/create" element={<ProductImageCreate />} />
        <Route path="products/:id/images/:imageId" element={<ProductImageEdit />} />
        <Route
          path="*"
          element={
            <section className="content-panel">
              <h1>Không tìm thấy trang quản trị</h1>
              <Link to="/admin">Về tổng quan</Link>
            </section>
          }
        />
      </Route>
    </Routes>
  );
}

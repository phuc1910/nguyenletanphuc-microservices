import { AdminCrud } from "@/components/admin/CategoryForm";
import { orderService } from "@/services/orderService";
import { money, orderStatus, orderStatusClass } from "@/components/common/ErrorMessage";
const statuses = ["PENDING", "NEW", "PENDING_STOCK", "CONFIRMED", "SHIPPING", "OUT_OF_STOCK", "CANCELLING", "FULFILLING", "COMPLETED", "DELIVERED", "CANCELLED", "CANCELED", "PROCESSING"].map(value => [value, orderStatus(value)]);
const columns = [
  { key: "id", label: "Mã đơn" },
  {
    key: "recipientName",
    label: "Người nhận",
    render: (row) => row.recipientName || "Chưa có thông tin",
  },
  {
    key: "orderDate",
    label: "Ngày đặt",
    render: (row) => new Date(row.orderDate).toLocaleString("vi-VN"),
  },
  {
    key: "status",
    label: "Trạng thái",
    render: (row) => (
      <span className={orderStatusClass(row.status)}>{orderStatus(row.status)}</span>
    ),
  },
  {
    key: "totalAmount",
    label: "Tổng tiền",
    number: true,
    render: (row) => <strong className="price">{money(row.totalAmount)}</strong>,
  },
];
export default function AdminOrdersPage() {
  return (
    <AdminCrud
      title="Đơn hàng"
      description="Theo dõi đơn hàng, thông tin giao hàng và giá bán đã chốt."
      service={orderService}
      columns={columns}
      detail
      statuses={statuses}
    />
  );
}

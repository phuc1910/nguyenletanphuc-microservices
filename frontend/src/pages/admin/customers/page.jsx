import { AdminCrud } from "@/components/admin/CategoryForm";
import { customerService } from "@/services/customerService";

const columns = [
  { key: "id", label: "Mã" }, { key: "name", label: "Khách hàng" }, { key: "email", label: "Email" },
  { key: "phone", label: "Điện thoại" }, { key: "address", label: "Địa chỉ" },
  { key: "active", label: "Trạng thái", render: row => <span className={"status-label " + (row.active ? "status-label--success" : "status-label--neutral")}>{row.active ? "Hoạt động" : "Ngưng"}</span> },
];
export default function CustomersPage() {
  return <AdminCrud title="Khách hàng" description="Quản lý thông tin khách hàng của website."
    statusKey="active" statuses={[["true", "Hoạt động"], ["false", "Ngưng"]]} service={customerService} columns={columns} />;
}

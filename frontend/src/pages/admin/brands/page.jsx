import { AdminCrud } from "@/components/admin/CategoryForm";
import BrandForm from "@/components/admin/BrandForm";
import { brandService } from "@/services/brandService";
const columns = [
  { key: "id", label: "Mã" },
  { key: "name", label: "Tên thương hiệu" },
  {
    key: "description",
    label: "Mô tả",
    render: (row) => row.description || "Chưa có mô tả",
  },
];
export default function AdminBrandPage() {
  return (
    <AdminCrud
      title="Thương hiệu"
      description="Quản lý thương hiệu của các sản phẩm đang kinh doanh."
      service={brandService}
      columns={columns}
      Form={BrandForm}
    />
  );
}

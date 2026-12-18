import { AdminCrud } from "@/components/admin/CategoryForm";
import { categoryService } from "@/services/categoryService";
const columns = [
  { key: "id", label: "Mã" },
  { key: "name", label: "Tên danh mục" },
  { key: "parentName", label: "Danh mục cha", render: row => row.parentName || "Không có (danh mục gốc)" },
  {
    key: "description",
    label: "Mô tả",
    render: (row) => row.description || "Chưa có mô tả",
  },
];
export default function AdminCategoryPage() {
  return (
    <AdminCrud
      title="Danh mục"
      description="Sắp xếp hàng hóa theo nhóm sản phẩm."
      service={categoryService}
      columns={columns}
    />
  );
}

import { AdminCrud } from "@/components/admin/CategoryForm";
import ProductForm from "@/components/admin/ProductForm";
import { productService } from "@/services/productService";
import { money } from "@/components/common/ErrorMessage";
const columns = [
  { key: "id", label: "Mã" },
  { key: "name", label: "Tên sản phẩm" },
  {
    key: "price",
    label: "Giá bán",
    number: true,
    render: (row) => <strong className="price">{money(row.price)}</strong>,
  },
  { key: "quantity", label: "Tồn kho", number: true },
  { key: "categoryId", label: "Danh mục", render: (row) => "#" + row.categoryId },
  { key: "brandId", label: "Thương hiệu", render: (row) => "#" + row.brandId },
];
export default function AdminProductsPage() {
  return (
    <AdminCrud
      title="Sản phẩm"
      description="Theo dõi giá bán, số lượng và ảnh của từng sản phẩm."
      service={productService}
      columns={columns}
      Form={ProductForm}
    />
  );
}

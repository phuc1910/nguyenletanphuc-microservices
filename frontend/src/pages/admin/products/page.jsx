import { useEffect, useState } from "react";
import { productImageService } from "@/services/productImageService";
import { ProductImage } from "@/components/common/Icon";
import ErrorMessage from "@/components/common/ErrorMessage";
import { AdminCrud } from "@/components/admin/CategoryForm";
import { productService } from "@/services/productService";
import { categoryService } from "@/services/categoryService";
import { brandService } from "@/services/brandService";
import { money } from "@/components/common/ErrorMessage";
const productColumns = (categories, brands) => [
  { key: "id", label: "Mã" },
  { key: "name", label: "Tên sản phẩm" },
  {
    key: "price",
    label: "Giá bán",
    number: true,
    render: (row) => <strong className="price">{money(row.price)}</strong>,
  },
  { key: "quantity", label: "Số lượng", number: true },
  { key: "categoryId", label: "Danh mục", render: (row) => categories.find(item => item.id === row.categoryId)?.name || "Chưa có thông tin" },
  { key: "brandId", label: "Thương hiệu", render: (row) => brands.find(item => item.id === row.brandId)?.name || "Chưa có thông tin" },
];
export default function AdminProductsPage() {
  const [images, setImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [errors, setErrors] = useState([]);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    Promise.allSettled([productImageService.getAll(), categoryService.getAll(), brandService.getAll()]).then(results => {
      if (!active) return;
      const setters = [setImages, setCategories, setBrands];
      const contexts = ["Không thể tải ảnh sản phẩm.", "Không thể tải tên danh mục.", "Không thể tải tên thương hiệu."];
      const failed = [];
      results.forEach((result, index) => {
        if (result.status === "fulfilled") setters[index](result.value);
        else failed.push({ error: result.reason, context: contexts[index] });
      });
      setErrors(failed);
    });
    return () => { active = false; };
  }, [reload]);
  const columns = productColumns(categories, brands);
  const imageColumn = { key: "image", label: "Ảnh", render: row =>
    <ProductImage src={images.find(img => img.productId === row.id)?.imageUrl} alt={row.name} /> };
  return (<>
    {errors.map(item => <ErrorMessage key={item.context} error={item.error} context={item.context} onRetry={() => setReload(v => v + 1)} />)}
    <AdminCrud
      title="Sản phẩm"
      description="Theo dõi giá bán và ảnh sản phẩm. Số lượng được quản lý tại trang Kho."
      service={productService}
      columns={[columns[0], imageColumn, ...columns.slice(1)]}
    />
  </>);
}

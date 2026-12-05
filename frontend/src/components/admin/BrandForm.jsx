import CategoryForm from "@/components/admin/CategoryForm";
import { brandService } from "@/services/brandService";
export default function BrandForm(props) {
  return (
    <CategoryForm
      {...props}
      service={brandService}
      title="thương hiệu"
      basePath="/admin/brands"
    />
  );
}

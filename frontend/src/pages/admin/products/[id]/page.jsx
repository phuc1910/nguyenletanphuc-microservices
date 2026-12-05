import { useParams } from "react-router-dom";
import ProductForm from "@/components/admin/ProductForm";
export default function UpdateProductAdminPage() {
  const { id } = useParams();
  return <ProductForm key={id} id={id} />;
}

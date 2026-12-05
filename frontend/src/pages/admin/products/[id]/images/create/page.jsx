import { useParams } from "react-router-dom";
import ProductImageForm from "@/components/admin/ProductImageForm";
export default function CreateProductImagePage() {
  const { id } = useParams();
  return <ProductImageForm key={id} productId={id} />;
}

import { useParams } from "react-router-dom";
import ProductImageForm from "@/components/admin/ProductImageForm";
export default function EditProductImagePage() {
  const { id, imageId } = useParams();
  return <ProductImageForm key={imageId} productId={id} imageId={imageId} />;
}

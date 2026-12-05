import { useParams } from "react-router-dom";
import BrandForm from "@/components/admin/BrandForm";
export default function EditBrandPage() {
  const { id } = useParams();
  return <BrandForm key={id} id={id} />;
}

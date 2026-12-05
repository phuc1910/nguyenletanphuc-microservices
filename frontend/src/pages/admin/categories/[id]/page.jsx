import { useParams } from "react-router-dom";
import CategoryForm from "@/components/admin/CategoryForm";
export default function EditCategoryPage() {
  const { id } = useParams();
  return <CategoryForm key={id} id={id} />;
}

import { useParams } from "react-router-dom";
import InventoryForm from "@/components/admin/InventoryForm";
export default function InventoryDetailPage() {
  const { id } = useParams();
  return <InventoryForm id={id} />;
}

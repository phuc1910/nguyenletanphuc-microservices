import { useParams } from "react-router-dom";
import CustomerForm from "@/components/admin/CustomerForm";
export default function CustomerDetailPage() {
  const { id } = useParams();
  return <CustomerForm id={id} />;
}

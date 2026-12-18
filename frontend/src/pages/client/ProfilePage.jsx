import PendingFeatures from "@/components/common/PendingFeatures";
import CustomerForm from "@/components/admin/CustomerForm";
import { getCurrentUser } from "@/services/authService";
export default function ProfilePage() { return <>
  <CustomerForm id={getCurrentUser().customerId} profile />
  {/* TODO(api): Đăng nhập và đăng ký khi dịch vụ xác thực sẵn sàng. */}
  <PendingFeatures title="Đăng nhập và đăng ký" features={["Đăng nhập", "Đăng ký"]} />
</>; }

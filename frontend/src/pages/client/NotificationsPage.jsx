import NotificationList from "@/components/common/NotificationList";
import { getCurrentUser } from "@/services/authService";
export default function NotificationsPage() { return <NotificationList customerId={getCurrentUser().customerId} />; }

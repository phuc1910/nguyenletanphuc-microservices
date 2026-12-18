import { useState } from "react";
import { orderService } from "@/services/orderService";
import ErrorMessage from "@/components/common/ErrorMessage";
import { notify } from "@/components/common/Toast";

export default function OrderActions({ order, admin = false, onChanged, compact = false }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  async function act(action) {
    if (busy) return;
    const message = action === "cancel" ? "Hủy đơn và giải phóng số hàng đang giữ?" : "Xác nhận đã giao hàng và hoàn tất đơn?";
    if (!window.confirm(message)) return;
    setBusy(true); setError(null);
    try {
      const data = action === "cancel" ? await orderService.cancel(order.id) : await orderService.complete(order.id);
      onChanged(data);
      notify("Đã gửi yêu cầu xử lý. Tải lại trạng thái để xem kết quả.");
    } catch (err) { setError(err); }
    finally { setBusy(false); }
  }
  if (!order.stockRequestId) return null;
  return <div className={compact ? "order-actions order-actions--compact" : "order-actions"}>
    <ErrorMessage error={error} />
    {order.status === "CONFIRMED" && <div className={compact ? "order-actions__buttons" : "form-actions"}>
      <button className="button button--danger" disabled={busy} onClick={() => act("cancel")}>Hủy đơn</button>
      {admin && <button className="button" disabled={busy} onClick={() => act("complete")}>Hoàn tất đơn</button>}
    </div>}
    {["CANCELLING", "FULFILLING"].includes(order.status) && <p className="muted">Đang chờ kho xử lý. Tải lại trạng thái để xem kết quả.</p>}
  </div>;
}

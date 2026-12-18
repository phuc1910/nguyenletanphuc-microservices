import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { notificationService } from "@/services/notificationService";
import ErrorMessage from "@/components/common/ErrorMessage";
import Spinner from "@/components/common/Spinner";

export default function NotificationList({ customerId, admin = false }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(null);
  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true); setError(null);
      try { const data = await notificationService.getAll(customerId); if (active) setRows(data); }
      catch (err) { if (active) setError(err); }
      finally { if (active) setLoading(false); }
    }
    load(); return () => { active = false; };
  }, [customerId, reload]);
  async function read(id) {
    if (busy) return;
    setBusy(id);
    try { const data = await notificationService.markRead(id); setRows(rows => rows.map(r => r.id === id ? data : r)); }
    catch (err) { setError(err); }
    finally { setBusy(null); }
  }
  return (
    <>
      <div className="page-heading"><h1>Thông báo</h1>
        <button className="button button--secondary" onClick={() => setReload(v => v + 1)}>Tải lại</button></div>
      <ErrorMessage error={error} onRetry={() => setReload(v => v + 1)} />
      {loading ? <Spinner /> : !error && <section className="content-panel">
        {rows.length === 0 ? <p>Chưa có thông báo.</p> : rows.map(n => <article className="notification-item" data-unread={!n.read} key={n.id}>
          <p><strong>{!n.read && <span className="sr-only">Chưa đọc. </span>}{n.message}</strong></p>
          <p className="muted">{admin && n.type && <span>{n.type} · </span>}{new Date(n.createdAt).toLocaleString("vi-VN")}</p>
          <div className="form-actions">
            {n.orderId && <Link to={admin ? `/admin/orders/${n.orderId}` : `/order-success?id=${n.orderId}`}>Xem đơn #{n.orderId}</Link>}
            {!n.read && <button className="button button--text" disabled={Boolean(busy)} onClick={() => read(n.id)}>Đánh dấu đã đọc</button>}
          </div>
        </article>)}
      </section>}
    </>
  );
}

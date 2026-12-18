import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import OrderActions from "@/components/common/OrderActions";
import Icon from "@/components/common/Icon";
import ErrorMessage, { money, orderStatus, orderStatusClass } from "@/components/common/ErrorMessage";
import { orderService } from "@/services/orderService";

export default function OrderSuccessPage() {
  const { state } = useLocation();
  const [search] = useSearchParams();
  const id = search.get("id") || state?.order?.id;
  const [order, setOrder] = useState(state?.order ?? null);
  const [items, setItems] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    if (!id) return;
    let active = true;
    async function load() {
      setLoading(true); setError(null);
      try {
        const [data, items] = await Promise.all([orderService.getById(id), orderService.getItems(id)]);
        if (active) { setOrder(data); setItems(items); }
      } catch (err) { if (active) setError(err); }
      finally { if (active) setLoading(false); }
    }
    load();
    return () => { active = false; };
  }, [id, reload]);
  return (
    <section className="content-panel order-receipt">
      {order && <div className="order-receipt__check"><Icon name="check" /></div>}
      <p className="page-heading__eyebrow">LunaShop</p>
      <h1>{order ? "Đơn hàng đã được ghi nhận" : "Thông tin đặt hàng"}</h1>
      <ErrorMessage error={error} onRetry={() => setReload(v => v + 1)} />
      {order ? <>
        <p className="muted">Cảm ơn bạn đã mua sắm tại LunaShop.</p>
        <dl className="order-receipt__details">
          <div><dt>Mã đơn hàng</dt><dd>#{order.id}</dd></div>
          <div><dt>Tổng tiền</dt><dd className="price">{money(order.totalAmount)}</dd></div>
          <div><dt>Trạng thái</dt><dd><span className={orderStatusClass(order.status)}>{orderStatus(order.status)}</span></dd></div>
        </dl>
        {order.status === "PENDING_STOCK" && <p>Đơn hàng đang chờ kiểm tra kho. Bạn có thể tải lại trạng thái để xem kết quả.</p>}
        {order.stockReason && <p role="status">{order.stockReason}</p>}
        <p>{order.recipientName} · {order.recipientPhone}</p><p>{order.shippingAddress}</p>
        <div className="table-scroll"><table className="data-table"><thead><tr><th>Sản phẩm</th><th>Số lượng</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead>
          <tbody>{items.map(item => <tr key={item.id}><td>{item.productName || `Sản phẩm #${item.productId}`}</td><td>{item.quantity}</td><td>{money(item.unitPrice)}</td><td>{money(Number(item.unitPrice) * item.quantity)}</td></tr>)}</tbody>
        </table></div>
        <OrderActions order={order} onChanged={setOrder} />
      </> : !id && <p className="muted">Chưa có thông tin đơn hàng trong lần truy cập này.</p>}
      <div className="form-actions">
        {id && <button className="button button--secondary" disabled={loading} onClick={() => setReload(v => v + 1)}>
          {loading ? "Đang tải…" : "Tải lại trạng thái"}</button>}
        <Link className="button button--secondary" to="/my-orders">Đơn hàng của tôi</Link>
        <Link className="button" to="/products">Tiếp tục mua sắm</Link>
      </div>
    </section>
  );
}

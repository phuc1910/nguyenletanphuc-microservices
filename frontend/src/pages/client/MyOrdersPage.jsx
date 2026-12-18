import OrderActions from "@/components/common/OrderActions";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCurrentUser } from "@/services/authService";
import { orderService } from "@/services/orderService";
import ErrorMessage, { money, orderStatus, orderStatusClass } from "@/components/common/ErrorMessage";
import Pagination from "@/components/common/Pagination";
import Spinner from "@/components/common/Spinner";

export default function MyOrdersPage() {
  const [result, setResult] = useState({ content: [], totalElements: 0, totalPages: 0 });
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true); setError(null);
      try {
        const data = await orderService.getPage({ customerId: getCurrentUser().customerId, page, size: 10 });
        if (active) setResult(data);
      } catch (err) { if (active) setError(err); }
      finally { if (active) setLoading(false); }
    }
    load(); return () => { active = false; };
  }, [page, reload]);
  return <div className="my-orders">
    <div className="page-heading"><h1>Đơn hàng của tôi</h1>
      <button className="button button--secondary" disabled={loading} onClick={() => setReload(v => v + 1)}>Tải lại</button></div>
    <ErrorMessage error={error} onRetry={() => setReload(v => v + 1)} />
    {loading ? <Spinner /> : <section className="table-panel"><div className="table-scroll"><table className="data-table">
      <thead><tr><th>Mã đơn</th><th>Ngày đặt</th><th>Trạng thái</th><th className="data-table__number">Tổng tiền</th><th>Thao tác</th></tr></thead>
      <tbody>{result.content.length === 0 ? <tr><td colSpan="5">Bạn chưa có đơn hàng.</td></tr> :
        result.content.map(o => <tr key={o.id}>
          <td>#{o.id}</td><td>{new Date(o.orderDate).toLocaleString("vi-VN")}</td>
          <td><span className={orderStatusClass(o.status)}>{orderStatus(o.status)}</span></td>
          <td className="data-table__number">{money(o.totalAmount)}</td><td><div className="my-orders__actions"><Link className="button button--secondary" to={`/order-success?id=${o.id}`}>Xem đơn</Link>
            <OrderActions compact order={o} onChanged={order => setResult(current => ({ ...current, content: current.content.map(row => row.id === order.id ? order : row) }))} /></div></td>
        </tr>)}</tbody>
    </table></div></section>}
    <Pagination page={page} totalPages={result.totalPages} total={result.totalElements} pageSize={10} onChange={setPage} disabled={loading} />
  </div>;
}

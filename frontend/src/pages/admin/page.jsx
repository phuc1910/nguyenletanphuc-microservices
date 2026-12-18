import PendingFeatures from "@/components/common/PendingFeatures";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ErrorMessage, { money, orderStatus, orderStatusClass } from "@/components/common/ErrorMessage";
import Spinner from "@/components/common/Spinner";
import { productService } from "@/services/productService";
import { customerService } from "@/services/customerService";
import { inventoryService } from "@/services/inventoryService";
import { orderService } from "@/services/orderService";

const dataLabels = { products: "sản phẩm", customers: "khách hàng", inventory: "kho", orders: "đơn hàng", recent: "đơn mới nhất" };
export default function DashboardPage() {
  const [data, setData] = useState({});
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const results = await Promise.allSettled([
        productService.getPage({ page: 0, size: 1 }),
        customerService.getPage({ page: 0, size: 1 }),
        inventoryService.getAll(),
        orderService.getSummary(),
        orderService.getPage({ page: 0, size: 5 }),
      ]);
      if (!active) return;
      const keys = ["products", "customers", "inventory", "orders", "recent"];
      const next = {}, failed = [];
      results.forEach((result, i) => {
        if (result.status === "fulfilled") next[keys[i]] = result.value;
        else failed.push({ key: keys[i], error: result.reason });
      });
      setData(next); setErrors(failed); setLoading(false);
    }
    load(); return () => { active = false; };
  }, [reload]);
  const o = data.orders || {};
  const out = data.inventory?.filter(i => i.available === 0).length ?? 0;
  const low = data.inventory?.filter(i => i.available > 0 && i.available <= 5).length ?? 0;
  const kpis = [
    ["Doanh thu đơn hoàn tất", data.orders ? money(o.completedAmount) : "—", "/admin/orders"],
    ["Tổng đơn hàng", o.totalOrders ?? "—", "/admin/orders"],
    ["Đang xử lý", o.processingOrders ?? "—", "/admin/orders"],
    ["Cảnh báo tồn kho", data.inventory ? out + low : "—", "/admin/inventory?stock=low"],
  ];
  const bars = [["Đang xử lý", o.processingOrders, "warn"], ["Đã xác nhận", o.confirmedOrders, "info"], ["Hoàn tất", o.completedOrders, "ok"], ["Đã hủy", o.cancelledOrders, "mute"]];
  return <>
    <div className="page-heading"><div><h1>Tổng quan</h1>
      <p className="muted">Tình hình đơn hàng, khách hàng và tồn kho của cửa hàng.</p></div>
      <button className="button button--secondary" onClick={() => setReload(v => v + 1)} disabled={loading}>Tải lại</button></div>
    {errors.length > 0 && <ErrorMessage error={errors[0].error}
      context={`Chưa tải được dữ liệu ${errors.map(item => dataLabels[item.key]).join(", ")}.`}
      onRetry={() => setReload(v => v + 1)} />}
    {loading ? <Spinner /> : <>
      <div className="dash-kpis">{kpis.map(([label, value, to]) => <Link className="dash-kpi" key={label} to={to}>
        <span>{label}</span><strong>{value}</strong></Link>)}</div>
      <div className="dash-grid">
        <section className="dash-panel"><h2>Đơn hàng theo trạng thái</h2>
          <div className="status-bar" role="img" aria-label="Tỉ lệ đơn hàng theo trạng thái">
            {bars.map(([label, v, tone]) => v > 0 && <i key={label} className={`status-bar__seg status-bar__seg--${tone}`} style={{ flexGrow: v }} />)}
          </div>
          <ul className="status-legend">{bars.map(([label, v, tone]) => <li key={label}>
            <i className={`status-bar__seg status-bar__seg--${tone}`} /><span>{label}</span><strong>{v ?? 0}</strong></li>)}</ul>
        </section>
        <section className="dash-panel"><h2>Cần chú ý</h2>
          <ul className="attention">
            <li><Link to="/admin/inventory?stock=out"><span>Sản phẩm hết hàng</span><strong>{out}</strong></Link></li>
            <li><Link to="/admin/inventory?stock=low"><span>Sắp hết hàng (1–5)</span><strong>{low}</strong></Link></li>
            <li><Link to="/admin/orders"><span>Đơn đang xử lý</span><strong>{o.processingOrders ?? 0}</strong></Link></li>
            <li><Link to="/admin/customers"><span>Khách hàng</span><strong>{data.customers?.totalElements ?? "—"}</strong></Link></li>
          </ul>
        </section>
      </div>
      {data.recent && <section className="table-panel"><div className="table-panel__toolbar"><strong>Đơn mới nhất</strong><Link to="/admin/orders">Xem tất cả</Link></div>
        <div className="table-scroll"><table className="data-table"><thead><tr><th>Mã đơn</th><th>Người nhận</th><th>Trạng thái</th><th className="data-table__number">Tổng tiền</th></tr></thead>
          <tbody>{data.recent.content.length ? data.recent.content.map(o => <tr key={o.id}>
            <td><Link to={`/admin/orders/${o.id}`}>#{o.id}</Link></td>
            <td>{o.recipientName || o.customerName || "Chưa có thông tin"}</td>
            <td><span className={orderStatusClass(o.status)}>{orderStatus(o.status)}</span></td><td className="data-table__number">{money(o.totalAmount)}</td>
          </tr>) : <tr><td colSpan="4">Chưa có đơn hàng.</td></tr>}</tbody>
        </table></div></section>}
    </>}
    {/* TODO(api): Biểu đồ doanh thu theo kỳ và phân quyền tài khoản. */}
    <PendingFeatures title="Biểu đồ doanh thu" features={["Xem doanh thu theo kỳ"]} />
    <PendingFeatures title="Phân quyền tài khoản" features={["Phân quyền Admin / Client"]} />
  </>;
}

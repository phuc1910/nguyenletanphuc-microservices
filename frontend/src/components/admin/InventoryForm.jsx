import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { inventoryService } from "@/services/inventoryService";
import { productService } from "@/services/productService";
import ErrorMessage from "@/components/common/ErrorMessage";
import Spinner from "@/components/common/Spinner";
import { notify } from "@/components/common/Toast";

export default function InventoryForm({ id }) {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [item, setItem] = useState(null);
  const [movements, setMovements] = useState([]);
  const [form, setForm] = useState({ productId: "", onHand: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true); setError(null);
      try {
        const [products, stock, movements, all] = await Promise.all([
          productService.getAll(), id ? inventoryService.getById(id) : null,
          id ? inventoryService.getMovements(id) : [], id ? [] : inventoryService.getAll(),
        ]);
        if (!active) return;
        setProducts(id ? products : products.filter(p => !all.some(i => i.productId === p.id)));
        setItem(stock); setMovements(movements);
        if (stock) setForm({ productId: stock.productId, onHand: stock.onHand });
      } catch (err) { if (active) setError(err); }
      finally { if (active) setLoading(false); }
    }
    load();
    return () => { active = false; };
  }, [id, reload]);
  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true); setError(null);
    try {
      if (id) await inventoryService.update(id, { onHand: Number(form.onHand) });
      else await inventoryService.create({ productId: Number(form.productId), onHand: Number(form.onHand) });
      notify(id ? "Đã điều chỉnh tồn kho." : "Đã thêm dữ liệu kho.");
      navigate("/admin/inventory");
    } catch (err) { setError(err); }
    finally { setSaving(false); }
  }
  return (
    <>
      <Link className="back-link" to="/admin/inventory">← Quay lại kho</Link>
      <div className="page-heading"><h1>{id ? "Chi tiết / sửa tồn kho" : "Thêm sản phẩm vào kho"}</h1>
        {id && <Link className="button" to={`/admin/inventory/${id}/receive`}>Nhập hàng</Link>}</div>
      <ErrorMessage error={error} onRetry={() => setReload(v => v + 1)} />
      {loading ? <Spinner /> : (
        <>
          <section className="content-panel form-panel">
            <form onSubmit={submit}><fieldset disabled={saving || (!item && Boolean(id))}>
              <label>Sản phẩm
                <select required disabled={Boolean(id)} value={form.productId}
                  onChange={e => {
                    const product = products.find(p => String(p.id) === e.target.value);
                    setForm({ productId: e.target.value, onHand: product?.quantity ?? 0 });
                  }}>
                  <option value="">Chọn sản phẩm</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} (#{p.id})</option>)}
                </select>
              </label>
              <label>Tồn thực tế
                <input type="number" required min={item?.reserved ?? 0} max="2147483647" step="1"
                  value={form.onHand} onChange={e => setForm({ ...form, onHand: e.target.value })} />
              </label>
              {item && <p>Đang giữ: <strong>{item.reserved}</strong> · Có thể bán: <strong>{item.available}</strong></p>}
              <div className="form-actions"><button className="button" type="submit" disabled={!form.productId}>
                {saving ? "Đang lưu…" : "Lưu tồn kho"}</button>
                <Link className="button button--secondary" to="/admin/inventory">Hủy</Link></div>
            </fieldset></form>
          </section>
          {id && <section className="table-panel">
            <div className="table-panel__toolbar"><strong>Lịch sử nhập / điều chỉnh kho</strong></div>
            <div className="table-scroll"><table className="data-table">
              <thead><tr><th>Thời gian</th><th>Thao tác</th><th>Số lượng</th></tr></thead>
              <tbody>{movements.length === 0 ? <tr><td colSpan="3">Chưa có lịch sử.</td></tr> :
                movements.map(m => <tr key={m.id}>
                  <td>{new Date(m.createdAt).toLocaleString("vi-VN")}</td>
                  <td>{{ INITIAL: "Tồn đầu kỳ", RECEIPT: "Nhập hàng",
                      SALE: "Xuất giao đơn", RELEASE: "Giải phóng giữ hàng", ADJUST_IN: "Điều chỉnh tăng", ADJUST_OUT: "Điều chỉnh giảm" }[m.movementType] || m.movementType}</td>
                  <td>{m.quantity}</td>
                </tr>)}</tbody>
            </table></div>
          </section>}
        </>
      )}
    </>
  );
}

import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import OrderActions from "@/components/common/OrderActions";
import { orderService } from "@/services/orderService";
import ErrorMessage, {
  errorText,
  FieldError,
  money,
  orderStatus,
  orderStatusClass,
  validate,
} from "@/components/common/ErrorMessage";
import Spinner from "@/components/common/Spinner";
import { notify } from "@/components/common/Toast";
const rules = {
  status: { required: true, label: "trạng thái", max: 255 },
  recipientName: { max: 200 },
  recipientPhone: { phone: true, max: 30 },
  shippingAddress: { max: 500 },
};
export default function AdminOrderDetailPage({
  recordId,
  startEditing = false,
  onDone,
  onCancel,
}) {
  const params = useParams();
  const [search] = useSearchParams();
  const id = String(recordId ?? params.id);
  const navigate = useNavigate();
  const busy = useRef(false);
  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    status: "",
    recipientName: "",
    recipientPhone: "",
    shippingAddress: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(startEditing || search.get("edit") === "1");
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const [order, items] = await Promise.all([
          orderService.getById(id),
          orderService.getItems(id),
        ]);
        if (active) {
          setOrder(order);
          setItems(items);
          setForm({
            status: order.status,
            recipientName: order.recipientName || "",
            recipientPhone: order.recipientPhone || "",
            shippingAddress: order.shippingAddress || "",
          });
        }
      } catch (error) {
        if (active) {
          setError(error);
          notify(errorText(error, "Không thể tải chi tiết đơn hàng."), "error");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchData();
    return () => {
      active = false;
    };
  }, [id, reload]);
  function back() {
    if (onCancel) onCancel();
    else navigate("/admin/orders");
  }
  function handleChange(event) {
    const { name, value } = event.target;
    const next = { ...form, [name]: value };
    setForm(next);
    setErrors((current) => ({ ...current, [name]: validate(next, rules)[name] }));
  }
  async function handleSubmit(event) {
    event.preventDefault();
    const found = validate(form, rules);
    setErrors(found);
    if (busy.current || !order || Object.keys(found).length) return;
    try {
      busy.current = true;
      setSaving(true);
      setActionError(null);
      const data = { ...form, customerId: order.customerId, orderDate: order.orderDate };
      const updated = await orderService.update(id, data);
      setOrder(updated);
      notify("Đã cập nhật đơn hàng.");
      if (onDone) onDone();
      else navigate("/admin/orders");
    } catch (error) {
      setActionError(error);
      notify(errorText(error, "Không thể lưu đơn hàng."), "error");
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  return (
    <>
      <button className="button button--text back-link" disabled={saving} onClick={back}>
        ← Quay lại danh sách
      </button>
      <div className="page-heading">
        <div>
          <p className="page-heading__eyebrow">Bán hàng / Đơn hàng</p>
          <h1>
            {editing ? "Sửa đơn hàng" : "Chi tiết đơn hàng"} #{id}
          </h1>
        </div>
        {!editing && order && !loading && !error && (
          <div className="form-actions">
          <button className="button button--secondary" onClick={() => setReload(v => v + 1)}>Tải lại trạng thái</button>
          {!["COMPLETED", "CANCELLED", "CANCELLING", "FULFILLING"].includes(order.status) && <button className="button" onClick={() => setEditing(true)}>
            Sửa đơn hàng
          </button>}
          </div>
        )}
      </div>
      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage
          error={error}
          context="Không thể tải chi tiết đơn hàng."
          onRetry={() => setReload((value) => value + 1)}
        />
      ) : (
        order &&
        (editing ? (
          <section className="content-panel form-panel">
            <h2>Thông tin đơn hàng</h2>
            <ErrorMessage error={actionError} context="Không thể lưu đơn hàng." />
            <form noValidate onSubmit={handleSubmit}>
              <fieldset disabled={saving}>
                <div className="form-grid">
                  {[
                    ["status", "Trạng thái", "text"],
                    ["recipientName", "Tên người nhận", "text"],
                    ["recipientPhone", "Số điện thoại", "tel"],
                  ].map(([name, label, type]) => (
                    <label key={name}>
                      {label}
                      {name === "status" && " *"}
                      <input
                        name={name}
                        type={type}
                        readOnly={name === "status"}
                        required={name === "status"}
                        maxLength={rules[name].max}
                        value={name === "status" ? orderStatus(form.status) : form[name]}
                        onChange={handleChange}
                        aria-invalid={Boolean(errors[name])}
                        aria-describedby={errors[name] ? `edit-${name}-error` : undefined}
                      />
                      <FieldError id={`edit-${name}-error`} message={errors[name]} />
                    </label>
                  ))}
                </div>
                <label>
                  Địa chỉ giao hàng
                  <textarea
                    name="shippingAddress"
                    maxLength={500}
                    value={form.shippingAddress}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.shippingAddress)}
                  />
                  <FieldError message={errors.shippingAddress} />
                </label>
                <div className="form-actions">
                  <button className="button" type="submit">
                    {saving ? <Spinner inline label="Đang lưu…" /> : "Lưu thay đổi"}
                  </button>
                  <button type="button" className="button button--secondary" onClick={back}>
                    Hủy
                  </button>
                </div>
              </fieldset>
            </form>
          </section>
        ) : (
          <>
            <section className="content-panel">
              <h2>Thông tin đơn hàng</h2>
              <OrderActions order={order} admin onChanged={setOrder} />
              {order.stockReason && <p role="status">{order.stockReason}</p>}
              <dl className="record-summary">
                <div>
                  <dt>Ngày đặt</dt>
                  <dd>{new Date(order.orderDate).toLocaleString("vi-VN")}</dd>
                </div>
                <div>
                  <dt>Trạng thái</dt>
                  <dd>
                    <span className={orderStatusClass(order.status)}>
                      {orderStatus(order.status)}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt>Tổng tiền</dt>
                  <dd className="price">{money(order.totalAmount)}</dd>
                </div>
              </dl>
              <dl className="record-summary">
                <div>
                  <dt>Người nhận</dt>
                  <dd>{order.recipientName || "Chưa có thông tin"}</dd>
                </div>
                <div>
                  <dt>Số điện thoại</dt>
                  <dd>{order.recipientPhone || "Chưa có thông tin"}</dd>
                </div>
                <div>
                  <dt>Địa chỉ giao hàng</dt>
                  <dd>{order.shippingAddress || "Chưa có thông tin"}</dd>
                </div>
              </dl>
            </section>
            <section className="table-panel">
              <div className="table-panel__toolbar">
                <strong>Sản phẩm trong đơn</strong>
                <span className="muted">{items.length} dòng sản phẩm</span>
              </div>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Sản phẩm</th>
                      <th className="data-table__number">Số lượng</th>
                      <th className="data-table__number">Giá đã chốt</th>
                      <th className="data-table__number">Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan="4">Đơn hàng chưa có chi tiết sản phẩm.</td>
                      </tr>
                    ) : (
                      items.map((item) => (
                        <tr className="data-table__row" key={item.id}>
                          <td className="data-table__name">
                            {item.productName || `Sản phẩm #${item.productId}`}
                          </td>
                          <td className="data-table__number">{item.quantity}</td>
                          <td className="data-table__number">{money(item.unitPrice)}</td>
                          <td className="data-table__number price">
                            {money(Number(item.unitPrice) * item.quantity)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ))
      )}
    </>
  );
}

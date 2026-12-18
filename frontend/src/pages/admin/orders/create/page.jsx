import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { productService } from "@/services/productService";
import { orderService } from "@/services/orderService";
import ErrorMessage, {
  errorText,
  FieldError,
  money,
  validate,
} from "@/components/common/ErrorMessage";
import Spinner from "@/components/common/Spinner";
import { notify } from "@/components/common/Toast";
import { customerService } from "@/services/customerService";
const rules = {
  customerId: { required: true, label: "khách hàng" },
  recipientName: { required: true, label: "tên người nhận", max: 200 },
  recipientPhone: { required: true, label: "số điện thoại", phone: true, max: 30 },
  shippingAddress: { required: true, label: "địa chỉ giao hàng", max: 500 },
};
function lineErrors(item) {
  return validate(item, {
    productId: { required: true, label: "sản phẩm" },
    quantity: { required: true, label: "số lượng", number: true, min: 1, integer: true },
  });
}
export default function CreateOrderPage({ onDone, onCancel }) {
  const navigate = useNavigate();
  const busy = useRef(false);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([{ productId: "", quantity: 1 }]);
  const [form, setForm] = useState({
    customerId: "",
    recipientName: "",
    recipientPhone: "",
    shippingAddress: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});
  const [itemErrors, setItemErrors] = useState([]);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    async function fetchData() {
      setLoading(true);
      setLoadError(null);
      try {
        const [data, customers] = await Promise.all([productService.getAll(), customerService.getAll()]);
        if (active) { setProducts(data); setCustomers(customers.filter(c => c.active)); }
      } catch (error) {
        if (active) {
          setLoadError(error);
          notify(errorText(error, "Không thể tải sản phẩm để tạo đơn."), "error");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchData();
    return () => {
      active = false;
    };
  }, [reload]);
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
  function handleItemChange(index, name, value) {
    const next = items.map((item, position) =>
      position === index ? { ...item, [name]: value } : item,
    );
    setItems(next);
    setItemErrors((current) =>
      current.map((row, position) => (position === index ? lineErrors(next[index]) : row)),
    );
  }
  async function handleSubmit(event) {
    event.preventDefault();
    const found = validate(form, rules);
    const foundItems = items.map(lineErrors);
    setErrors(found);
    setItemErrors(foundItems);
    if (
      busy.current ||
      loading ||
      loadError ||
      !products.length ||
      Object.keys(found).length ||
      foundItems.some((row) => Object.keys(row).length)
    )
      return;
    try {
      busy.current = true;
      setSaving(true);
      setError(null);
      const data = {
        ...form,
        customerId: Number(form.customerId),
        items: items.map((item) => ({
          productId: Number(item.productId),
          quantity: Number(item.quantity),
        })),
      };
      await orderService.create(data);
      notify("Đã tạo đơn hàng.");
      if (onDone) onDone();
      else navigate("/admin/orders");
    } catch (error) {
      setError(error);
      notify(errorText(error, "Không thể tạo đơn hàng."), "error");
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  return (
    <>
      <button
        type="button"
        className="button button--text back-link"
        disabled={saving}
        onClick={back}
      >
        ← Quay lại danh sách
      </button>
      <div className="page-heading">
        <div>
          <p className="page-heading__eyebrow">Bán hàng / Đơn hàng</p>
          <h1>Thêm đơn hàng</h1>
          <p className="page-heading__description">
            Nhập thông tin nhận hàng và sản phẩm đặt mua.
          </p>
        </div>
      </div>
      {loading ? (
        <Spinner />
      ) : loadError ? (
        <ErrorMessage
          error={loadError}
          context="Không thể tải sản phẩm để tạo đơn."
          onRetry={() => setReload((value) => value + 1)}
        />
      ) : !products.length ? (
        <section className="empty-state">
          <h2>Chưa có sản phẩm để tạo đơn</h2>
          <p>Cần thêm sản phẩm trước khi lập đơn hàng.</p>
          <button className="button button--secondary" onClick={back}>
            Quay lại danh sách
          </button>
        </section>
      ) : (
        <section className="content-panel form-panel">
          <ErrorMessage error={error} context="Không thể tạo đơn hàng." />
          <form noValidate onSubmit={handleSubmit}>
            <fieldset disabled={saving}>
              <h2>Thông tin nhận hàng</h2>
              <label>Khách hàng *<select required value={form.customerId} onChange={e => {
                const c = customers.find(c => String(c.id) === e.target.value);
                setForm({ customerId: e.target.value, recipientName: c?.name || "", recipientPhone: c?.phone || "", shippingAddress: c?.address || "" });
                setErrors({});
              }}><option value="">Chọn khách hàng</option>{customers.map(c => <option key={c.id} value={c.id}>{c.name} — {c.phone}</option>)}</select>
                <FieldError message={errors.customerId} /></label>
              <div className="form-grid">
                {[
                  ["recipientName", "Tên người nhận", "text"],
                  ["recipientPhone", "Số điện thoại", "tel"],
                ].map(([name, label, type]) => (
                  <label key={name}>
                    {label} *
                    <input
                      name={name}
                      type={type}
                      required
                      maxLength={rules[name].max}
                      value={form[name]}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors[name])}
                      aria-describedby={errors[name] ? `order-${name}-error` : undefined}
                    />
                    <FieldError id={`order-${name}-error`} message={errors[name]} />
                  </label>
                ))}
              </div>
              <label>
                Địa chỉ giao hàng *
                <textarea
                  name="shippingAddress"
                  required
                  maxLength={500}
                  value={form.shippingAddress}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.shippingAddress)}
                  aria-describedby={
                    errors.shippingAddress ? "order-address-error" : undefined
                  }
                />
                <FieldError id="order-address-error" message={errors.shippingAddress} />
              </label>
              <h2>Sản phẩm đặt mua</h2>
              <div className="order-lines">
                {items.map((item, index) => (
                  <div className="order-line" key={index}>
                    <label>
                      Sản phẩm *
                      <select
                        required
                        value={item.productId}
                        onChange={(event) =>
                          handleItemChange(index, "productId", event.target.value)
                        }
                        aria-invalid={Boolean(itemErrors[index]?.productId)}
                        aria-describedby={
                          itemErrors[index]?.productId
                            ? `order-line-product-${index}`
                            : undefined
                        }
                      >
                        <option value="">Chọn sản phẩm</option>
                        {products.map((product) => (
                          <option key={product.id} value={product.id}>
                            {product.name} — {money(product.price)}
                          </option>
                        ))}
                      </select>
                      <FieldError
                        id={`order-line-product-${index}`}
                        message={itemErrors[index]?.productId}
                      />
                    </label>
                    <label>
                      Số lượng *
                      <input
                        type="number"
                        min="1"
                        step="1"
                        required
                        value={item.quantity}
                        aria-invalid={Boolean(itemErrors[index]?.quantity)}
                        aria-describedby={
                          itemErrors[index]?.quantity
                            ? `order-line-quantity-${index}`
                            : undefined
                        }
                        onChange={(event) =>
                          handleItemChange(index, "quantity", event.target.value)
                        }
                      />
                      <FieldError
                        id={`order-line-quantity-${index}`}
                        message={itemErrors[index]?.quantity}
                      />
                    </label>
                    <button
                      type="button"
                      className="button button--text order-line__remove"
                      disabled={items.length === 1}
                      onClick={() => {
                        setItems((current) =>
                          current.filter((_, position) => position !== index),
                        );
                        setItemErrors([]);
                      }}
                    >
                      Bỏ dòng
                    </button>
                  </div>
                ))}
              </div>
              <button
                className="button button--secondary"
                type="button"
                onClick={() =>
                  setItems((current) => [...current, { productId: "", quantity: 1 }])
                }
              >
                Thêm sản phẩm
              </button>
              <div className="form-actions">
                <button className="button" type="submit">
                  {saving ? <Spinner inline label="Đang lưu…" /> : "Lưu đơn hàng"}
                </button>
                <button type="button" className="button button--secondary" onClick={back}>
                  Hủy
                </button>
              </div>
            </fieldset>
          </form>
        </section>
      )}
    </>
  );
}

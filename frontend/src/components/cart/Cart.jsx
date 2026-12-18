import PendingFeatures from "@/components/common/PendingFeatures";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { orderService } from "@/services/orderService";
import Icon from "@/components/common/Icon";
import ErrorMessage, {
  ConfirmDelete,
  errorText,
  FieldError,
  money,
  validate,
} from "@/components/common/ErrorMessage";
import Spinner from "@/components/common/Spinner";
import { notify } from "@/components/common/Toast";
import { getCurrentUser } from "@/services/authService";
import { customerService } from "@/services/customerService";
const rules = {
  recipientName: { required: true, label: "tên người nhận", max: 200 },
  recipientPhone: { required: true, label: "số điện thoại", phone: true, max: 30 },
  shippingAddress: { required: true, label: "địa chỉ giao hàng", max: 500 },
};
export default function Cart({ selectedProducts, onQuantityChange, onRemove, onClear }) {
  const navigate = useNavigate();
  const busy = useRef(false);
  const [recipient, setRecipient] = useState({
    recipientName: "",
    recipientPhone: "",
    shippingAddress: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});
  const [quantityErrors, setQuantityErrors] = useState({});
  const [removing, setRemoving] = useState(null);
  useEffect(() => {
    let active = true;
    customerService.getById(getCurrentUser().customerId).then(customer => {
      if (active) setRecipient({ recipientName: customer.name, recipientPhone: customer.phone, shippingAddress: customer.address });
    }).catch(err => { if (active) setError(err); });
    return () => { active = false; };
  }, []);
  const totalAmount = selectedProducts.reduce(
    (sum, product) => sum + Number(product.price) * product.quantity,
    0,
  );
  function handleChange(event) {
    const { name, value } = event.target;
    const next = { ...recipient, [name]: value };
    setRecipient(next);
    setErrors((current) => ({ ...current, [name]: validate(next, rules)[name] }));
  }
  async function handleCreateOrder(event) {
    event.preventDefault();
    const found = validate(recipient, rules);
    setErrors(found);
    if (
      busy.current ||
      selectedProducts.length === 0 ||
      selectedProducts.some(p => !Number.isSafeInteger(p.quantity) || p.quantity < 1 || p.quantity > 1000000) ||
      Object.keys(found).length ||
      Object.values(quantityErrors).some(Boolean)
    )
      return;
    const orderData = {
      customerId: getCurrentUser().customerId,
      ...recipient,
      items: selectedProducts.map((product) => ({
        productId: product.id,
        quantity: Number(product.quantity),
      })),
    };
    try {
      busy.current = true;
      setLoading(true);
      setError(null);
      const result = await orderService.create(orderData);
      onClear();
      notify("Đặt hàng thành công. Đơn hàng đã được ghi nhận.");
      navigate(`/order-success?id=${result.id}`, { state: { order: result } });
    } catch (error) {
      setError(error);
      notify(errorText(error, "Không thể đặt hàng."), "error");
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }
  if (!selectedProducts.length)
    return (
      <section className="empty-state">
        <span className="empty-state__icon">
          <Icon name="cart" />
        </span>
        <h2>Giỏ hàng đang trống</h2>
        <p>Chọn sản phẩm bạn cần trước khi đặt hàng.</p>
        <Link className="button" to="/products">
          Xem sản phẩm
        </Link>
      </section>
    );
  return (
    <>
      <ErrorMessage error={error} context="Không thể đặt hàng." />
      <form className="checkout" onSubmit={handleCreateOrder} noValidate>
        <fieldset className="checkout__items" disabled={loading}>
          <section className="content-panel">
            <h2>Sản phẩm đã chọn</h2>
            <div className="table-scroll">
            <table className="data-table cart-table">
              <thead><tr><th>Sản phẩm</th><th>Số lượng</th><th className="data-table__number">Thành tiền</th></tr></thead>
              <tbody>{selectedProducts.map((product) => (
              <tr key={product.id}>
                <td>
                  <h3>
                    <Link to={`/products/${product.id}`}>{product.name}</Link>
                  </h3>
                  <p className="muted">{money(product.price)} / sản phẩm</p>
                  <button
                    className="button button--text checkout__remove"
                    type="button"
                    onClick={() => setRemoving(product)}
                  >
                    Xóa khỏi giỏ
                  </button>
                </td>
                <td><label>
                  <span className="sr-only">Số lượng</span>
                  <input
                    aria-label={`Số lượng ${product.name}`}
                    type="number"
                    min="1"
                    step="1"
                    max="1000000"
                    defaultValue={product.quantity}
                    aria-invalid={Boolean(quantityErrors[product.id])}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      const valid = Number.isSafeInteger(value) && value > 0 && value <= 1000000;
                      setQuantityErrors((current) => ({
                        ...current,
                        [product.id]: valid ? "" : "Nhập số nguyên từ 1 đến 1.000.000.",
                      }));
                      if (valid) onQuantityChange(product.id, value);
                    }}
                  />
                  <FieldError message={quantityErrors[product.id]} />
                </label></td>
                <td className="data-table__number"><strong className="price">
                  {money(Number(product.price) * product.quantity)}
                </strong></td>
              </tr>
            ))}</tbody></table></div>
          </section>
          <section className="content-panel checkout__recipient">
            <h2>Thông tin nhận hàng</h2>
            <div className="form-grid">
              {["recipientName", "recipientPhone"].map((name) => (
                <label key={name}>
                  {name === "recipientName" ? "Tên người nhận" : "Số điện thoại"} *
                  <input
                    name={name}
                    type={name === "recipientPhone" ? "tel" : "text"}
                    autoComplete={name === "recipientPhone" ? "tel" : "name"}
                    maxLength={rules[name].max}
                    value={recipient[name]}
                    required
                    aria-invalid={Boolean(errors[name])}
                    aria-describedby={errors[name] ? `checkout-${name}` : undefined}
                    onChange={handleChange}
                  />
                  <FieldError id={`checkout-${name}`} message={errors[name]} />
                </label>
              ))}
            </div>
            <label>
              Địa chỉ giao hàng *
              <textarea
                name="shippingAddress"
                autoComplete="street-address"
                maxLength={500}
                required
                value={recipient.shippingAddress}
                aria-invalid={Boolean(errors.shippingAddress)}
                aria-describedby={errors.shippingAddress ? "checkout-address" : undefined}
                onChange={handleChange}
              />
              <FieldError id="checkout-address" message={errors.shippingAddress} />
            </label>
          </section>
        </fieldset>
        <section className="checkout__summary">
          <h2>Thông tin thanh toán</h2>
          <p className="muted">
            {selectedProducts.reduce((sum, item) => sum + item.quantity, 0)} sản phẩm trong
            giỏ hàng
          </p>
          {/* TODO(api): Mã giảm giá và thanh toán trực tuyến. */}
          <PendingFeatures title="Tùy chọn thanh toán" features={["Mã giảm giá", "Thanh toán online"]} />
          <div className="checkout__total">
            <span>Tổng tiền dự kiến</span>
            <strong className="price">{money(totalAmount)}</strong>
          </div>
          <p className="muted">Giá và tổng tiền được xác nhận khi đơn hàng được tạo.</p>
          <button
            className="button checkout__submit"
            type="submit"
            disabled={loading || Object.values(quantityErrors).some(Boolean)}
          >
            {loading ? <Spinner inline label="Đang đặt hàng…" /> : "Đặt hàng"}
          </button>
          <Link className="back-link" to="/products">
            ← Tiếp tục mua sắm
          </Link>
        </section>
      </form>
      {removing && (
        <ConfirmDelete
          name={removing.name}
          busy={false}
          onCancel={() => setRemoving(null)}
          onConfirm={() => {
            onRemove(removing.id);
            setQuantityErrors((current) => ({ ...current, [removing.id]: "" }));
            notify(`Đã xóa ${removing.name} khỏi giỏ hàng.`);
            setRemoving(null);
          }}
        />
      )}
    </>
  );
}

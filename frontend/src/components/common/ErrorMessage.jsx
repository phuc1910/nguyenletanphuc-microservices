import { useEffect, useRef } from "react";
import Spinner from "./Spinner";

export function errorText(error, context = "Không thể hoàn tất thao tác.") {
  if (!error?.response)
    return context + " Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.";
  const status = error.response.status;
  if ([400, 409, 422].includes(status) && typeof error.response.data?.message === "string")
    return error.response.data.message;
  if (status === 404) return "Không tìm thấy dữ liệu. Bản ghi có thể đã bị xóa.";
  if (status === 400 || status === 422)
    return "Thông tin chưa hợp lệ. Vui lòng kiểm tra các trường và thử lại.";
  if (status === 409)
    return "Dữ liệu đang được sử dụng hoặc đã tồn tại. Vui lòng kiểm tra lại.";
  if (status >= 500) return context + " Máy chủ đang gặp sự cố. Vui lòng thử lại sau.";
  return context + " Vui lòng thử lại.";
}
export function money(value) {
  return Number(value || 0).toLocaleString("vi-VN") + " ₫";
}
export function orderStatusClass(value) {
  if (["DELIVERED", "COMPLETED", "PAID"].includes(value))
    return "status-label status-label--success";
  if (["PENDING_STOCK", "PENDING", "NEW", "PROCESSING", "CANCELLING"].includes(value))
    return "status-label status-label--warning";
  if (["CANCELLED", "CANCELED"].includes(value)) return "status-label status-label--neutral";
  if (value === "OUT_OF_STOCK") return "status-label status-label--danger";
  return "status-label";
}
export function orderStatus(value) {
  return (
    {
      CANCELLING: "Đang hủy đơn",
      FULFILLING: "Đang hoàn tất",
      PENDING_STOCK: "Chờ kiểm tra kho",
      OUT_OF_STOCK: "Không đủ hàng",
      PENDING: "Chờ xử lý",
      CONFIRMED: "Đã xác nhận",
      PROCESSING: "Đang xử lý",
      SHIPPED: "Đang giao",
      SHIPPING: "Đang giao",
      DELIVERED: "Đã giao",
      COMPLETED: "Hoàn tất",
      CANCELLED: "Đã hủy",
      CANCELED: "Đã hủy",
      NEW: "Đơn mới",
      PAID: "Đã thanh toán",
    }[value] ||
    value ||
    "Chưa cập nhật"
  );
}
export function validate(form, rules) {
  const errors = {};
  for (const [name, rule] of Object.entries(rules)) {
    const value = String(form[name] ?? "").trim();
    if (rule.required && !value) errors[name] = "Vui lòng nhập " + rule.label + ".";
    else if (
      value &&
      rule.number &&
      (!Number.isFinite(Number(value)) ||
        Number(value) < (rule.min ?? 0) ||
        (rule.integer && !Number.isSafeInteger(Number(value))))
    )
      errors[name] = rule.integer
        ? "Vui lòng nhập số nguyên từ " + (rule.min ?? 0) + "."
        : "Giá bán phải là số lớn hơn 0.";
    else if (
      value &&
      rule.phone &&
      (!/^[+\d\s().-]{8,30}$/.test(value) ||
        value.replace(/\D/g, "").length < 8 ||
        value.replace(/\D/g, "").length > 15)
    )
      errors[name] = "Vui lòng nhập số điện thoại hợp lệ.";
    else if (rule.max && value.length > rule.max)
      errors[name] = "Tối đa " + rule.max + " ký tự.";
  }
  return errors;
}
export function FieldError({ message, id }) {
  return message ? (
    <span id={id} className="field-error" role="alert">
      {message}
    </span>
  ) : null;
}
export function ConfirmDelete({ name, busy, onCancel, onConfirm }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="confirm-dialog"
      aria-labelledby="delete-title"
      aria-describedby="delete-description"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
    >
      <h2 id="delete-title">Xác nhận xóa</h2>
      <p id="delete-description">
        Xóa <strong>{name}</strong>? Thao tác này sẽ xóa bản ghi khỏi danh sách.
      </p>
      <div className="form-actions">
        <button
          type="button"
          className="button button--secondary"
          disabled={busy}
          onClick={onCancel}
          autoFocus
        >
          Giữ lại
        </button>
        <button
          type="button"
          className="button button--danger"
          disabled={busy}
          onClick={onConfirm}
        >
          {busy ? <Spinner inline label="Đang xóa…" /> : "Xóa bản ghi"}
        </button>
      </div>
    </dialog>
  );
}
export default function ErrorMessage({ error, context, onRetry }) {
  if (!error) return null;
  return (
    <div className="error-notice" role="alert">
      <div>
        <strong>{errorText(error, context)}</strong>
        {onRetry && <p>Bạn có thể thử tải lại dữ liệu tại đây.</p>}
      </div>
      {onRetry && (
        <button type="button" className="button button--secondary" onClick={onRetry}>
          Thử lại
        </button>
      )}
    </div>
  );
}

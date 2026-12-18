import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { inventoryService } from "@/services/inventoryService";
import ErrorMessage from "@/components/common/ErrorMessage";
import Spinner from "@/components/common/Spinner";
import { notify } from "@/components/common/Toast";

export default function StockReceiptPage() {
  const { id } = useParams();
  const requestId = useRef(crypto.randomUUID());
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    inventoryService
      .getById(id)
      .then((data) => {
        if (active) setItem(data);
      })
      .catch((err) => {
        if (active) setError(err);
      });
    return () => {
      active = false;
    };
  }, [id]);
  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      await inventoryService.receive(id, { quantity: Number(quantity), requestId: requestId.current });
      notify("Đã nhập hàng và ghi lịch sử kho.");
      navigate(`/admin/inventory/${id}`);
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <Link className="back-link" to="/admin/inventory">
        ← Quay lại kho
      </Link>
      <div className="page-heading">
        <h1>Nhập hàng</h1>
      </div>
      <ErrorMessage error={error} />
      {!item && !error ? (
        <Spinner />
      ) : (
        item && (
          <section className="content-panel form-panel">
            <p>
              Sản phẩm #{item.productId} · Tồn thực tế: {item.onHand} · Đang
              giữ: {item.reserved}
            </p>
            <form onSubmit={submit}>
              <fieldset disabled={saving}>
                <label>
                  Số lượng nhập
                  <input
                    type="number"
                    required
                    min="1"
                    max="1000000"
                    step="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </label>
                <div className="form-actions">
                  <button className="button">
                    {saving ? "Đang lưu…" : "Xác nhận nhập hàng"}
                  </button>
                  <Link
                    className="button button--secondary"
                    to="/admin/inventory"
                  >
                    Hủy
                  </Link>
                </div>
              </fieldset>
            </form>
          </section>
        )
      )}
    </>
  );
}

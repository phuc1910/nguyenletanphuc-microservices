import { Link, useLocation } from "react-router-dom";
import Icon from "@/components/common/Icon";
import { money, orderStatus } from "@/components/common/ErrorMessage";
export default function OrderSuccessPage() {
  const { state } = useLocation();
  const order = state?.order;
  return (
    <section className="content-panel order-receipt">
      {order && (
        <div className="order-receipt__check">
          <Icon name="check" />
        </div>
      )}
      <p className="page-heading__eyebrow">LunaShop</p>
      <h1>{order ? "Đơn hàng đã được ghi nhận" : "Thông tin đặt hàng"}</h1>
      {order ? (
        <>
          <p className="muted">Cảm ơn bạn đã mua sắm tại LunaShop.</p>
          <dl className="order-receipt__details">
            <div>
              <dt>Mã đơn hàng</dt>
              <dd>#{order.id}</dd>
            </div>
            <div>
              <dt>Tổng tiền</dt>
              <dd className="price">{money(order.totalAmount)}</dd>
            </div>
            <div>
              <dt>Trạng thái</dt>
              <dd>{orderStatus(order.status)}</dd>
            </div>
          </dl>
        </>
      ) : (
        <p className="muted">Chưa có thông tin đơn hàng trong lần truy cập này.</p>
      )}
      <Link className="button" to="/products">
        Tiếp tục mua sắm
      </Link>
    </section>
  );
}

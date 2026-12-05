import Cart from "@/components/cart/Cart";
export default function CartPage({ cart }) {
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="page-heading__eyebrow">Đơn hàng của bạn</p>
          <h1>Giỏ hàng</h1>
          <p className="page-heading__description">
            Kiểm tra sản phẩm và điền thông tin nhận hàng.
          </p>
        </div>
      </div>
      <Cart {...cart} />
    </>
  );
}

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
      {cart.storageError && <p className="error-notice" role="status">Trình duyệt chưa lưu được giỏ hàng. Hãy giữ trang đang mở cho đến khi đặt hàng xong.</p>}
      <Cart {...cart} />
    </>
  );
}

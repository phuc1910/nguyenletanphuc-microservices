import { Link } from "react-router-dom";
import { notify } from "@/components/common/Toast";

export default function Footer({ categories }) {
  // TODO(api): Lấy thông tin liên hệ và chính sách đã công bố của cửa hàng.
  const pending = () => notify("Chức năng này chưa kết nối", "info");
  return <footer className="site-footer"><div className="site-width site-footer__inner">
    <div><Link to="/" className="brand__wordmark">Luna<span>Shop</span></Link><p>Thiết bị công nghệ và phụ kiện</p></div>
    <div><strong>Danh mục</strong><Link to="/products">Tất cả sản phẩm</Link>
      {categories.slice(0, 4).map(c => <Link key={c.id} to={`/products?categoryId=${c.id}`}>{c.name}</Link>)}</div>
    <div><strong>Hỗ trợ khách hàng</strong><button onClick={pending}>Liên hệ</button>
      <button onClick={pending}>Chính sách mua hàng</button><Link to="/my-orders">Tra cứu đơn hàng</Link></div>
  </div></footer>;
}

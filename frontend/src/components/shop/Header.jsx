import { Link, NavLink, useNavigate, useSearchParams } from "react-router-dom";
import Icon from "@/components/common/Icon";
import { getCurrentUser } from "@/services/authService";

export default function Header({ count }) {
  const navigate = useNavigate();
  const [search] = useSearchParams();
  function findProduct(event) {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get("q") || "").trim();
    navigate(q ? "/products?" + new URLSearchParams({ q }) : "/products");
  }
  return <header className="site-header">
    <div className="site-width site-header__main">
      <Link className="brand" to="/" aria-label="LunaShop – Trang chủ">
        <span className="brand__wordmark">Luna<span>Shop</span></span>
      </Link>
      <form className="site-header__search" role="search" onSubmit={findProduct} key={search.get("q") || ""}>
        <Icon name="search" />
        <input type="search" name="q" maxLength={200} defaultValue={search.get("q") || ""}
          aria-label="Tìm sản phẩm" placeholder="Tìm bàn phím, chuột, màn hình…" />
        <button type="submit" aria-label="Tìm kiếm"><Icon name="arrow" /></button>
      </form>
      <div className="header-actions">
        <NavLink to="/notifications" className="header-icon" aria-label="Thông báo"><Icon name="bell" /></NavLink>
        <NavLink to="/profile" className="header-avatar" aria-label="Thông tin tài khoản">{getCurrentUser().initials}</NavLink>
        <NavLink to="/cart" className="site-header__cart" aria-label={`Giỏ hàng, ${count} sản phẩm`}>
          <Icon name="cart" /><span>Giỏ hàng</span><b className="site-header__count">{count}</b>
        </NavLink>
      </div>
    </div>
    <nav className="site-width site-header__nav" aria-label="Điều hướng chính">
      <NavLink className="site-header__link" to="/" end>Trang chủ</NavLink>
      <NavLink className="site-header__link" to="/products">Sản phẩm</NavLink>
      <NavLink className="site-header__link" to="/my-orders">Đơn hàng của tôi</NavLink>
    </nav>
  </header>;
}

import { Link, NavLink } from "react-router-dom";
import logo from "@/assets/logo_shop.png";
import Icon from "@/components/common/Icon";
export default function Header({ count }) {
  return (
    <header className="site-header">
      <div className="site-width site-header__main">
        <Link className="brand" to="/" aria-label="LunaShop — Trang chủ">
          <span className="brand__emblem">
            <img className="brand__logo" src={logo} alt="" />
          </span>
          <span className="brand__wordmark">LunaShop</span>
        </Link>
        <p className="site-header__description">Thiết bị công nghệ</p>
        <Link className="site-header__cart" to="/cart">
          <Icon name="cart" />
          <span>Giỏ hàng</span>
          <span className="site-header__count" aria-label={`${count} sản phẩm`}>
            {count}
          </span>
        </Link>
      </div>
      <nav className="site-width site-header__nav" aria-label="Điều hướng chính">
        <NavLink className="site-header__link" to="/" end>
          Trang chủ
        </NavLink>
        <NavLink className="site-header__link" to="/products">
          Sản phẩm
        </NavLink>
      </nav>
    </header>
  );
}

import { Link } from "react-router-dom";
import logo from "@/assets/logo_shop.png";
import Icon from "@/components/common/Icon";
export default function AdminHeader({ user, menuOpen, onMenuToggle }) {
  return (
    <header className="admin-header">
      <div className="admin-header__brand">
        <button
          className="button button--icon admin-header__menu"
          onClick={onMenuToggle}
          aria-label="Mở menu quản lý"
          aria-expanded={menuOpen}
          aria-controls="admin-menu"
        >
          <Icon name="menu" />
        </button>
        <Link className="brand" to="/admin" aria-label="LunaShop — Tổng quan">
          <span className="brand__emblem">
            <img className="brand__logo" src={logo} alt="" />
          </span>
          <span className="brand__wordmark">LunaShop</span>
        </Link>
      </div>
      <div className="admin-header__profile">
        <span className="admin-header__avatar" aria-hidden="true">
          {user.initials}
        </span>
        <span>
          <strong>{user.name}</strong>
          <span className="admin-header__role">{user.role}</span>
        </span>
      </div>
    </header>
  );
}

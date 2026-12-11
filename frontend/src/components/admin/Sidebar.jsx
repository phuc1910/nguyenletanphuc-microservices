import { NavLink } from "react-router-dom";
import { useEffect, useRef } from "react";
import Icon from "@/components/common/Icon";
const groups = [
  { title: "Không gian làm việc", links: [["/admin", "Tổng quan", "overview"]] },
  {
    title: "Hàng hóa",
    links: [
      ["/admin/products", "Sản phẩm", "product"],
      ["/admin/inventory", "Quản lý kho", "product"],
      ["/admin/categories", "Danh mục", "category"],
      ["/admin/brands", "Thương hiệu", "brand"],
    ],
  },
  { title: "Bán hàng", links: [["/admin/orders", "Đơn hàng", "order"]] },
];
export default function Sidebar({ open, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.querySelector("button")?.focus();
    function handleKey(event) {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const elements = ref.current.querySelectorAll("a, button");
      const first = elements[0],
        last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener("keydown", handleKey);
      previous?.focus();
    };
  }, [open, onClose]);
  return (
    <>
      {open && (
        <button
          className="sidebar-scrim"
          onClick={onClose}
          aria-label="Đóng menu quản lý"
          tabIndex={-1}
        />
      )}
      <aside
        ref={ref}
        id="admin-menu"
        className={"admin-sidebar" + (open ? " admin-sidebar--open" : "")}
        role={open ? "dialog" : undefined}
        aria-modal={open ? "true" : undefined}
        aria-label="Menu quản lý"
      >
        <div className="admin-sidebar__mobile">
          <strong>Quản lý cửa hàng</strong>
          <button className="button button--icon" onClick={onClose} aria-label="Đóng menu">
            <Icon name="close" />
          </button>
        </div>
        <nav aria-label="Quản trị">
          {groups.map((group) => (
            <div className="admin-sidebar__group" key={group.title}>
              <p className="admin-sidebar__label">{group.title}</p>
              {group.links.map(([path, label, icon]) => (
                <NavLink
                  className={({ isActive }) =>
                    "admin-sidebar__link" + (isActive ? " admin-sidebar__link--active" : "")
                  }
                  key={path}
                  to={path}
                  end={path === "/admin"}
                  onClick={onClose}
                >
                  <Icon name={icon} />
                  {label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <p className="admin-sidebar__footnote">LunaShop · Quản lý bán hàng</p>
      </aside>
    </>
  );
}

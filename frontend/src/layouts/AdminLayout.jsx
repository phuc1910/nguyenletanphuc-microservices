import { useCallback, useState } from "react";
import { Outlet } from "react-router-dom";
import AdminHeader from "@/components/admin/AdminHeader";
import Sidebar from "@/components/admin/Sidebar";
import AdminFooter from "@/components/admin/AdminFooter";
const ADMIN_USER = { name: "Quản trị viên", role: "Quản lý cửa hàng", initials: "QT" };
export default function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  return (
    <div className="admin-shell">
      <a className="skip-link" href="#admin-content">
        Đến nội dung chính
      </a>
      <AdminHeader
        user={ADMIN_USER}
        menuOpen={menuOpen}
        onMenuToggle={() => setMenuOpen((value) => !value)}
      />
      <div className="admin-shell__body">
        <Sidebar open={menuOpen} onClose={closeMenu} />
        <main id="admin-content" className="admin-shell__content">
          <Outlet />
        </main>
      </div>
      <AdminFooter />
    </div>
  );
}

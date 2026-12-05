import { Outlet } from "react-router-dom";
import Header from "@/components/shop/Header";
import Footer from "@/components/shop/Footer";
export default function ClientLayout({ count }) {
  return (
    <div className="shop-shell">
      <a className="skip-link" href="#shop-content">
        Đến nội dung chính
      </a>
      <Header count={count} />
      <main id="shop-content" className="site-width shop-shell__content">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

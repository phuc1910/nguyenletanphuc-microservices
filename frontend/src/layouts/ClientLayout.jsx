import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Header from "@/components/shop/Header";
import Footer from "@/components/shop/Footer";
import { categoryService } from "@/services/categoryService";

export default function ClientLayout({ count }) {
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState(null);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    categoryService.getAll().then(data => {
      if (active) { setCategories(data); setCategoryError(null); }
    }).catch(err => { if (active) setCategoryError(err); });
    return () => { active = false; };
  }, [reload]);
  return (
    <div className="shop-shell">
      <a className="skip-link" href="#shop-content">Đến nội dung chính</a>
      <Header count={count} />
      <main id="shop-content" className="site-width shop-shell__content">
        <Outlet context={{ categories, categoryError, retryCategories: () => setReload(v => v + 1) }} />
      </main>
      <Footer categories={categories} />
    </div>
  );
}

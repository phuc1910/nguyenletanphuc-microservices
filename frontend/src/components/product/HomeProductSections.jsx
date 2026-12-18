import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { productService } from "@/services/productService";
import { productImageService } from "@/services/productImageService";
import { brandService } from "@/services/brandService";
import { inventoryService } from "@/services/inventoryService";
import { orderService } from "@/services/orderService";
import ProductCard from "./ProductCard";
import Icon from "@/components/common/Icon";
import Spinner from "@/components/common/Spinner";
import ErrorMessage from "@/components/common/ErrorMessage";

export default function HomeProductSections({ cart }) {
  const { categories, categoryError, retryCategories } = useOutletContext();
  const [data, setData] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const results = await Promise.allSettled([
        productService.getAll(), productImageService.getAll(), brandService.getAll(),
        inventoryService.getAll(), orderService.getBestSellingProducts(),
      ]);
      if (!active) return;
      const next = {}, failed = {};
      ["products", "images", "brands", "stock", "sales"].forEach((key, index) => {
        if (results[index].status === "fulfilled") next[key] = results[index].value;
        else failed[key] = results[index].reason;
      });
      setData(next); setErrors(failed); setLoading(false);
    }
    load();
    return () => { active = false; };
  }, [reload]);
  const retry = () => setReload(value => value + 1);
  const products = data.products || [];
  const newest = [...products].sort((a, b) => b.id - a.id).slice(0, 4);
  const bestSelling = (data.sales || []).map(item => products.find(p => p.id === item.productId)).filter(Boolean).slice(0, 4);
  const sections = [
    { id: "newest", title: "Sản phẩm mới nhất", products: newest, empty: "Chưa có sản phẩm." },
    { id: "best-selling", title: "Sản phẩm bán chạy", products: bestSelling, error: errors.sales,
      empty: "Chưa có sản phẩm từ đơn hàng đã hoàn tất hoặc đã giao." },
    { id: "promotions", title: "Sản phẩm khuyến mãi", products: [], empty: "Chưa có sản phẩm khuyến mãi." },
  ];
  return <>
    <ErrorMessage error={categoryError} context="Chưa tải được danh mục." onRetry={retryCategories} />
    {categories.length > 0 && <nav className="category-strip" aria-label="Danh mục sản phẩm">
      <strong><Icon name="overview" /> Danh mục</strong>
      {categories.map(c => <Link key={c.id} to={`/products?categoryId=${c.id}`}>{c.name}</Link>)}
    </nav>}
    {Object.entries(errors).filter(([key]) => !["products", "sales"].includes(key)).map(([key, error]) =>
      <ErrorMessage key={key} error={error} context="Chưa tải đủ ảnh, thương hiệu hoặc tồn kho." onRetry={retry} />)}
    {sections.map(section => <section className="home-product-section" key={section.id} aria-labelledby={`home-${section.id}`}>
      <div className="catalog-heading"><h2 id={`home-${section.id}`}>{section.title}</h2>
        <Link to="/products">Xem tất cả sản phẩm <Icon name="arrow" /></Link></div>
      {loading ? <Spinner /> : errors.products || section.error ?
        <ErrorMessage error={errors.products || section.error} context={`Không thể tải ${section.title.toLocaleLowerCase("vi")}.`} onRetry={retry} /> :
        section.products.length ? <div className="product-grid">
          {section.products.map(product => <ProductCard key={product.id} product={product}
            brand={data.brands?.find(b => b.id === product.brandId)?.name}
            imageUrl={data.images?.find(image => image.productId === product.id)?.imageUrl}
            available={data.stock ? data.stock.find(item => item.productId === product.id)?.available ?? 0 : null}
            cartQuantity={cart.selectedProducts.find(item => item.id === product.id)?.quantity || 0}
            onAdd={cart.onAdd} />)}
        </div> : <div className="content-panel"><p className="muted">{section.empty}</p></div>}
    </section>)}
  </>;
}

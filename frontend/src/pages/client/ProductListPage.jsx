import { useEffect, useState } from "react";
import { Link, useOutletContext, useSearchParams } from "react-router-dom";
import { productService } from "@/services/productService";
import { productImageService } from "@/services/productImageService";
import { brandService } from "@/services/brandService";
import { inventoryService } from "@/services/inventoryService";
import Icon from "@/components/common/Icon";
import ProductCard from "@/components/product/ProductCard";
import Pagination from "@/components/common/Pagination";
import ErrorMessage from "@/components/common/ErrorMessage";
import Spinner from "@/components/common/Spinner";

const pageSize = 12;

export default function ProductListPage({ cart, home = false }) {
  const [search, setSearch] = useSearchParams();
  const { categories, categoryError, retryCategories } = useOutletContext();
  const [products, setProducts] = useState([]);
  const [images, setImages] = useState([]);
  const [brands, setBrands] = useState([]);
  const [stock, setStock] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});
  const [reload, setReload] = useState(0);
  const q = search.get("q") || "";
  const categoryId = search.get("categoryId") || "";
  const brandId = search.get("brandId") || "";
  const min = search.get("min") || "";
  const max = search.get("max") || "";
  const sort = search.get("sort") || "newest";

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const results = await Promise.allSettled([
        productService.getAll(), productImageService.getAll(), brandService.getAll(), inventoryService.getAll(),
      ]);
      if (!active) return;
      const failures = {};
      const keys = ["products", "images", "brands", "stock"];
      const setters = [setProducts, setImages, setBrands, setStock];
      results.forEach((result, i) => {
        if (result.status === "fulfilled") setters[i](result.value);
        else { failures[keys[i]] = result.reason; setters[i](i === 3 ? null : []); }
      });
      setErrors(failures);
      setLoading(false);
    }
    load();
    return () => { active = false; };
  }, [reload]);

  function update(values) {
    const next = new URLSearchParams(search);
    next.delete("page");
    Object.entries(values).forEach(([key, value]) => {
      if (value) next.set(key, value); else next.delete(key);
    });
    setSearch(next);
  }

  function applyFilters(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (form.elements.min.value && form.elements.max.value &&
        Number(form.elements.min.value) > Number(form.elements.max.value)) {
      form.elements.max.setCustomValidity("Giá đến phải lớn hơn hoặc bằng giá từ.");
      form.elements.max.reportValidity();
      return;
    }
    update(Object.fromEntries(new FormData(form)));
  }

  const filtered = products.filter(p =>
    p.name.toLocaleLowerCase("vi").includes(q.trim().toLocaleLowerCase("vi")) &&
    (!categoryId || String(p.categoryId) === categoryId) &&
    (!brandId || String(p.brandId) === brandId) &&
    (!min || Number(p.price) >= Number(min)) && (!max || Number(p.price) <= Number(max))
  ).sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price || b.id - a.id;
    if (sort === "price-desc") return b.price - a.price || b.id - a.id;
    return b.id - a.id;
  });
  const pages = Math.ceil(filtered.length / pageSize);
  const page = home ? 0 : Math.min(Math.max(0, parseInt(search.get("page"), 10) || 0), Math.max(0, pages - 1));
  const secondaryError = errors.images || errors.brands || errors.stock || categoryError;
  const missing = [[errors.images, "ảnh"], [errors.brands, "thương hiệu"], [errors.stock, "tồn kho"], [categoryError, "danh mục"]]
    .filter(([err]) => err).map(([, label]) => label).join(", ");
  const retry = () => { setReload(v => v + 1); if (categoryError) retryCategories(); };
  const heading = home ? <h2>Sản phẩm mới nhất</h2> : <h1>Danh sách sản phẩm</h1>;

  return <>
    {home && categories.length > 0 && <nav className="category-strip" aria-label="Danh mục sản phẩm">
      <strong><Icon name="overview" /> Danh mục</strong>
      {categories.map(c => <Link key={c.id} to={`/products?categoryId=${c.id}`}>{c.name}</Link>)}
    </nav>}
    <div className="catalog-heading">{heading}{home && <Link to="/products">Xem tất cả <Icon name="arrow" /></Link>}</div>
    <div className={home ? "catalog-home" : "catalog-layout"}>
      {!home && <aside className="catalog-filters">
        <h2><Icon name="filter" /> Bộ lọc</h2>
        <form key={[categoryId, brandId, min, max].join(":")} onSubmit={applyFilters}
          onInput={e => e.currentTarget.elements.max.setCustomValidity("")}>
          <label>Danh mục<select name="categoryId" defaultValue={categoryId}><option value="">Tất cả danh mục</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label>Thương hiệu<select name="brandId" defaultValue={brandId}><option value="">Tất cả thương hiệu</option>
            {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
          <fieldset className="price-range"><legend>Khoảng giá (₫)</legend>
            <label>Từ<input name="min" type="number" min="0" defaultValue={min} /></label>
            <label>Đến<input name="max" type="number" min="0" defaultValue={max} /></label>
          </fieldset>
          <div className="filter-actions"><button>Áp dụng</button><button type="button" className="button--text"
            onClick={e => { e.currentTarget.form.elements.max.setCustomValidity(""); e.currentTarget.form.reset(); update({ categoryId: "", brandId: "", min: "", max: "" }); }}>Xóa lọc</button></div>
        </form>
      </aside>}
      <section className="catalog-results" aria-label="Kết quả sản phẩm">
        {!home && <div className="catalog-toolbar">
          <form key={q} role="search" onSubmit={e => { e.preventDefault(); update({ q: new FormData(e.currentTarget).get("q").trim() }); }}>
            <input name="q" aria-label="Tên sản phẩm" type="search" maxLength={200} defaultValue={q} placeholder="Tên sản phẩm" />
            <button className="button--secondary" aria-label="Tìm sản phẩm theo tên"><Icon name="search" /></button>
          </form>
          {!loading && !errors.products && <span>{filtered.length} sản phẩm</span>}
          <select aria-label="Sắp xếp sản phẩm" value={sort} onChange={e => update({ sort: e.target.value })}>
            <option value="newest">Mới nhất</option><option value="price-asc">Giá tăng dần</option><option value="price-desc">Giá giảm dần</option>
          </select>
        </div>}
        {loading ? <Spinner /> : errors.products ? <ErrorMessage error={errors.products} context="Không thể tải danh sách sản phẩm." onRetry={retry} /> : <>
          <ErrorMessage error={secondaryError} context={`Chưa tải được ${missing}.`} onRetry={retry} />
          {filtered.length ? <div className="product-grid">
            {filtered.slice(page * pageSize, (page + 1) * pageSize).map(p => <ProductCard key={p.id} product={p}
              brand={brands.find(b => b.id === p.brandId)?.name}
              available={stock ? stock.find(i => i.productId === p.id)?.available ?? 0 : null}
              cartQuantity={cart.selectedProducts.find(i => i.id === p.id)?.quantity || 0}
              imageUrl={images.find(i => i.productId === p.id)?.imageUrl} onAdd={cart.onAdd} />)}
          </div> : <div className="empty-state"><h2>{products.length ? "Không tìm thấy sản phẩm phù hợp" : "Chưa có sản phẩm"}</h2>
            {products.length > 0 && <button className="button--secondary" onClick={() => setSearch({})}>Xem tất cả sản phẩm</button>}</div>}
          {!home && filtered.length > 0 && <Pagination page={page} totalPages={pages} total={filtered.length} pageSize={pageSize}
            onChange={value => update({ page: String(value) })} />}
        </>}
      </section>
    </div>
  </>;
}

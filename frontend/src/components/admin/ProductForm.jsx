import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { productService } from "@/services/productService";
import { categoryService } from "@/services/categoryService";
import { brandService } from "@/services/brandService";
import ProductImages from "@/components/admin/ProductImages";
import ErrorMessage, {
  errorText,
  FieldError,
  validate,
} from "@/components/common/ErrorMessage";
import Spinner from "@/components/common/Spinner";
import { notify } from "@/components/common/Toast";
const rules = {
  name: { label: "tên sản phẩm", required: true, max: 200 },
  price: { label: "giá bán", required: true, number: true, min: 0.01 },
  quantity: {
    label: "số lượng",
    required: true,
    number: true,
    min: 0,
    integer: true,
  },
  categoryId: { label: "danh mục", required: true },
  brandId: { label: "thương hiệu", required: true },
};
export default function ProductForm({ id, onDone, onCancel }) {
  const navigate = useNavigate();
  const [search] = useSearchParams();
  const busy = useRef(false);
  const [form, setForm] = useState({
    name: "",
    price: "",
    quantity: 0,
    categoryId: "",
    brandId: "",
  });
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});
  const [reload, setReload] = useState(0);
  const [tab, setTab] = useState(
    search.get("tab") === "images" ? "images" : "information",
  );
  useEffect(() => {
    let active = true;
    async function fetchData() {
      setLoading(true);
      setLoadError(null);
      try {
        const [categories, brands, product] = await Promise.all([
          categoryService.getAll(),
          brandService.getAll(),
          id ? productService.getById(id) : Promise.resolve(null),
        ]);
        if (!active) return;
        setCategories(categories);
        setBrands(brands);
        if (product)
          setForm({
            name: product.name,
            price: product.price,
            quantity: product.quantity,
            categoryId: product.categoryId,
            brandId: product.brandId,
          });
      } catch (error) {
        if (active) {
          setLoadError(error);
          notify(errorText(error, "Không thể tải dữ liệu sản phẩm."), "error");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchData();
    return () => {
      active = false;
    };
  }, [id, reload]);
  function back() {
    if (onCancel) onCancel();
    else navigate("/admin/products");
  }
  function handleChange(event) {
    const { name, value } = event.target;
    const next = { ...form, [name]: value };
    setForm(next);
    setErrors((current) => ({
      ...current,
      [name]: validate(next, rules)[name],
    }));
  }
  async function handleSubmit(event) {
    event.preventDefault();
    const found = validate(form, rules);
    setErrors(found);
    if (busy.current || loading || loadError || Object.keys(found).length)
      return;
    try {
      busy.current = true;
      setSaving(true);
      setError(null);
      const data = {
        ...form,
        name: form.name.trim(),
        price: Number(form.price),
        quantity: Number(form.quantity),
        categoryId: Number(form.categoryId),
        brandId: Number(form.brandId),
      };
      if (id) await productService.update(id, data);
      else await productService.create(data);
      notify(id ? "Đã cập nhật sản phẩm." : "Đã thêm sản phẩm.");
      if (onDone) onDone();
      else navigate("/admin/products");
    } catch (error) {
      setError(error);
      notify(errorText(error, "Không thể lưu sản phẩm."), "error");
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  return (
    <>
      <button
        className="button button--text back-link"
        disabled={saving}
        onClick={back}
      >
        ← Quay lại danh sách
      </button>
      <div className="page-heading">
        <div>
          <p className="page-heading__eyebrow">Hàng hóa / Sản phẩm</p>
          <h1>{id ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h1>
          <p className="page-heading__description">
            {id
              ? form.name
              : "Nhập thông tin hàng hóa. Trường có dấu * là bắt buộc."}
          </p>
        </div>
      </div>
      {loading ? (
        <Spinner />
      ) : loadError ? (
        <ErrorMessage
          error={loadError}
          context="Không thể tải dữ liệu sản phẩm."
          onRetry={() => setReload((value) => value + 1)}
        />
      ) : (
        <>
          {id && (
            <div
              className="record-tabs"
              role="group"
              aria-label="Thông tin sản phẩm"
            >
              <button
                className={
                  "record-tabs__tab" +
                  (tab === "information" ? " record-tabs__tab--active" : "")
                }
                aria-pressed={tab === "information"}
                disabled={saving}
                onClick={() => setTab("information")}
              >
                Thông tin sản phẩm
              </button>
              <button
                className={
                  "record-tabs__tab" +
                  (tab === "images" ? " record-tabs__tab--active" : "")
                }
                aria-pressed={tab === "images"}
                disabled={saving}
                onClick={() => setTab("images")}
              >
                Ảnh sản phẩm
              </button>
            </div>
          )}
          {tab === "images" ? (
            <ProductImages productId={String(id)} productName={form.name} />
          ) : (
            <section className="content-panel form-panel">
              <ErrorMessage error={error} context="Không thể lưu sản phẩm." />
              <form noValidate onSubmit={handleSubmit}>
                <fieldset disabled={saving}>
                  <h2>Thông tin hàng hóa</h2>
                  <label>
                    Tên sản phẩm *
                    <input
                      name="name"
                      required
                      maxLength={200}
                      value={form.name}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={
                        errors.name ? "product-name-error" : undefined
                      }
                    />
                    <FieldError id="product-name-error" message={errors.name} />
                  </label>
                  <div className="form-grid">
                    {[["price", "Giá bán (₫)", ".01", ".01"]].map(
                      ([name, label, min, step]) => (
                        <label key={name}>
                          {label} *
                          <input
                            name={name}
                            type="number"
                            min={min}
                            step={step}
                            required
                            value={form[name]}
                            onChange={handleChange}
                            aria-invalid={Boolean(errors[name])}
                            aria-describedby={
                              errors[name] ? `product-${name}-error` : undefined
                            }
                          />
                          <FieldError
                            id={`product-${name}-error`}
                            message={errors[name]}
                          />
                        </label>
                      ),
                    )}
                    {[
                      ["categoryId", "Danh mục", categories],
                      ["brandId", "Thương hiệu", brands],
                    ].map(([name, label, options]) => (
                      <label key={name}>
                        {label} *
                        <select
                          name={name}
                          required
                          value={form[name]}
                          onChange={handleChange}
                          aria-invalid={Boolean(errors[name])}
                          aria-describedby={
                            errors[name] ? `product-${name}-error` : undefined
                          }
                        >
                          <option value="">
                            Chọn {label.toLocaleLowerCase("vi")}
                          </option>
                          {options.map((option) => (
                            <option key={option.id} value={option.id}>
                              {option.name}
                            </option>
                          ))}
                        </select>
                        <FieldError
                          id={`product-${name}-error`}
                          message={errors[name]}
                        />
                      </label>
                    ))}
                  </div>
                  {(!categories.length || !brands.length) && (
                    <p className="form-panel__note">
                      Cần có danh mục và thương hiệu trước khi thêm sản phẩm.
                    </p>
                  )}
                  {!id && (
                    <p className="muted">
                      Sau khi lưu, mở sản phẩm để quản lý ảnh trong thẻ Ảnh sản
                      phẩm.
                    </p>
                  )}
                  <div className="form-actions">
                    <button
                      type="submit"
                      className="button"
                      disabled={!categories.length || !brands.length}
                    >
                      {saving ? (
                        <Spinner inline label="Đang lưu…" />
                      ) : (
                        "Lưu sản phẩm"
                      )}
                    </button>
                    <button
                      type="button"
                      className="button button--secondary"
                      onClick={back}
                    >
                      Hủy
                    </button>
                  </div>
                </fieldset>
              </form>
            </section>
          )}
        </>
      )}
    </>
  );
}

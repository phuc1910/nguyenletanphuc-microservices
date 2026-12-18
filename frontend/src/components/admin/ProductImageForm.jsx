import PendingFeatures from "@/components/common/PendingFeatures";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { productService } from "@/services/productService";
import { productImageService } from "@/services/productImageService";
import { ProductImage } from "@/components/common/Icon";
import ErrorMessage, { errorText, FieldError } from "@/components/common/ErrorMessage";
import Spinner from "@/components/common/Spinner";
import { notify } from "@/components/common/Toast";
export default function ProductImageForm({ productId, imageId, onDone, onCancel }) {
  const navigate = useNavigate();
  const busy = useRef(false);
  const [product, setProduct] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [error, setError] = useState(null);
  const [fieldError, setFieldError] = useState("");
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    async function fetchData() {
      setLoading(true);
      setLoadError(null);
      try {
        const [product, image] = await Promise.all([
          productService.getById(productId),
          imageId ? productImageService.getById(imageId) : Promise.resolve(null),
        ]);
        if (image && String(image.productId) !== String(productId))
          throw { response: { status: 404 } };
        if (active) {
          setProduct(product);
          if (image) setImageUrl(image.imageUrl);
        }
      } catch (error) {
        if (active) {
          setLoadError(error);
          notify(errorText(error, "Không thể tải thông tin ảnh."), "error");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchData();
    return () => {
      active = false;
    };
  }, [productId, imageId, reload]);
  function validateUrl(value) {
    if (!value.trim()) return "Vui lòng nhập đường dẫn ảnh.";
    if (value.length > 255) return "Đường dẫn tối đa 255 ký tự.";
    if (!/^(https?:\/\/|\/)[^\s]+$/i.test(value.trim()))
      return "Nhập đường dẫn https://, http:// hoặc bắt đầu bằng /.";
    return "";
  }
  function back() {
    if (onCancel) onCancel();
    else navigate(`/admin/products/${productId}?tab=images`);
  }
  async function handleSubmit(event) {
    event.preventDefault();
    const found = validateUrl(imageUrl);
    setFieldError(found);
    if (busy.current || loading || loadError || found) return;
    try {
      busy.current = true;
      setSaving(true);
      setError(null);
      const data = { productId: Number(productId), imageUrl: imageUrl.trim() };
      if (imageId) await productImageService.update(imageId, data);
      else await productImageService.create(data);
      notify(imageId ? "Đã cập nhật ảnh sản phẩm." : "Đã thêm ảnh sản phẩm.");
      if (onDone) onDone();
      else navigate(`/admin/products/${productId}?tab=images`);
    } catch (error) {
      setError(error);
      notify(errorText(error, "Không thể lưu ảnh sản phẩm."), "error");
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  return (
    <>
      <button className="button button--text back-link" disabled={saving} onClick={back}>
        ← Quay lại {onCancel ? "danh sách ảnh" : "sản phẩm"}
      </button>
      <div className="page-heading">
        <div>
          <h1>{imageId ? "Sửa ảnh sản phẩm" : "Thêm ảnh sản phẩm"}</h1>
          <p className="page-heading__description">{product?.name}</p>
        </div>
      </div>
      {loading ? (
        <Spinner />
      ) : loadError ? (
        <ErrorMessage
          error={loadError}
          context="Không thể tải thông tin ảnh."
          onRetry={() => setReload((value) => value + 1)}
        />
      ) : (
        <section className="content-panel form-panel">
          <ErrorMessage error={error} context="Không thể lưu ảnh sản phẩm." />
          <form noValidate onSubmit={handleSubmit}>
            <fieldset disabled={saving}>
              <label>
                Đường dẫn ảnh *
                <input
                  required
                  maxLength={255}
                  value={imageUrl}
                  onChange={(event) => {
                    setImageUrl(event.target.value);
                    setFieldError(validateUrl(event.target.value));
                  }}
                  placeholder="https://... hoặc /images/san-pham.jpg"
                  aria-invalid={Boolean(fieldError)}
                  aria-describedby={fieldError ? "image-url-error" : undefined}
                />
                <FieldError id="image-url-error" message={fieldError} />
              </label>
              {imageUrl && !fieldError && (
                <div className="image-manager__preview">
                  <ProductImage src={imageUrl.trim()} alt="Ảnh xem trước" />
                </div>
              )}
              {/* TODO(api): Upload ảnh trực tiếp. */}
              <PendingFeatures title="Tải ảnh từ thiết bị" features={["Chọn tệp ảnh"]} />
              <div className="form-actions">
                <button className="button" type="submit">
                  {saving ? <Spinner inline label="Đang lưu…" /> : "Lưu ảnh"}
                </button>
                <button className="button button--secondary" type="button" onClick={back}>
                  Hủy
                </button>
              </div>
            </fieldset>
          </form>
        </section>
      )}
    </>
  );
}

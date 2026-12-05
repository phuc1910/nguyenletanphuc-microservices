import { useEffect, useRef, useState } from "react";
import { productImageService } from "@/services/productImageService";
import ProductImageForm from "@/components/admin/ProductImageForm";
import { ProductImage } from "@/components/common/Icon";
import ErrorMessage, { ConfirmDelete, errorText } from "@/components/common/ErrorMessage";
import Spinner from "@/components/common/Spinner";
import { notify } from "@/components/common/Toast";
export default function ProductImages({ productId, productName }) {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [view, setView] = useState(null);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  const busy = useRef(false);
  useEffect(() => {
    let active = true;
    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const rows = await productImageService.getAll();
        if (active)
          setImages(rows.filter((image) => String(image.productId) === String(productId)));
      } catch (error) {
        if (active) {
          setError(error);
          notify(errorText(error, "Không thể tải ảnh sản phẩm."), "error");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchData();
    return () => {
      active = false;
    };
  }, [productId, reload]);
  async function handleDelete() {
    if (busy.current) return;
    try {
      busy.current = true;
      setDeleting(true);
      await productImageService.delete(removing.id);
      setImages((rows) => rows.filter((row) => row.id !== removing.id));
      setRemoving(null);
      notify("Đã xóa ảnh sản phẩm.");
    } catch (error) {
      notify(errorText(error, "Không thể xóa ảnh sản phẩm."), "error");
    } finally {
      busy.current = false;
      setDeleting(false);
    }
  }
  if (view)
    return (
      <ProductImageForm
        key={view.id || "new"}
        productId={productId}
        imageId={view.id}
        onDone={() => {
          setView(null);
          setReload((value) => value + 1);
        }}
        onCancel={() => setView(null)}
      />
    );
  return (
    <section className="content-panel image-manager">
      <div className="content-panel__heading">
        <h2>Ảnh sản phẩm</h2>
        <button className="button" disabled={loading} onClick={() => setView({})}>
          Thêm ảnh
        </button>
      </div>
      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage
          error={error}
          context="Không thể tải ảnh sản phẩm."
          onRetry={() => setReload((value) => value + 1)}
        />
      ) : images.length === 0 ? (
        <div className="empty-state">
          <h3>Sản phẩm chưa có ảnh</h3>
          <p>Thêm ảnh để khách hàng nhận biết sản phẩm.</p>
          <button className="button button--secondary" onClick={() => setView({})}>
            Thêm ảnh đầu tiên
          </button>
        </div>
      ) : (
        <div className="image-manager__grid">
          {images.map((image, index) => (
            <article className="image-manager__item" key={image.id}>
              <ProductImage
                src={image.imageUrl}
                alt={`Ảnh ${index + 1} của ${productName || "sản phẩm"}`}
              />
              <p className="image-manager__url">{image.imageUrl}</p>
              <div className="image-manager__actions">
                <button
                  className="button button--secondary"
                  onClick={() => setView({ id: image.id })}
                >
                  Sửa ảnh
                </button>
                <button
                  className="button button--danger"
                  onClick={() => setRemoving(image)}
                >
                  Xóa
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
      {removing && (
        <ConfirmDelete
          name={`ảnh #${removing.id} của ${productName || "sản phẩm #" + productId}`}
          busy={deleting}
          onCancel={() => setRemoving(null)}
          onConfirm={handleDelete}
        />
      )}
    </section>
  );
}

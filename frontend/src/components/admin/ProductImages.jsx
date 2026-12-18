import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { productImageService } from "@/services/productImageService";
import { ProductImage } from "@/components/common/Icon";
import ErrorMessage, { ConfirmDelete, errorText } from "@/components/common/ErrorMessage";
import Spinner from "@/components/common/Spinner";
import { notify } from "@/components/common/Toast";

export default function ProductImages({ productId, productName }) {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true); setError(null);
      try {
        const rows = await productImageService.getAll();
        if (active) setImages(rows.filter(i => String(i.productId) === String(productId)));
      } catch (err) { if (active) setError(err); }
      finally { if (active) setLoading(false); }
    }
    load(); return () => { active = false; };
  }, [productId, reload]);
  async function remove() {
    if (deleting) return;
    setDeleting(true);
    try {
      await productImageService.delete(removing.id);
      setRemoving(null); setReload(v => v + 1); notify("Đã xóa ảnh sản phẩm.");
    } catch (err) { setError(err); setRemoving(null); notify(errorText(err), "error"); }
    finally { setDeleting(false); }
  }
  return <section className="content-panel image-manager">
    <div className="content-panel__heading"><h2>Ảnh sản phẩm</h2>
      <Link className="button" to={`/admin/products/${productId}/images/create`}>Thêm ảnh</Link></div>
    <ErrorMessage error={error} onRetry={() => setReload(v => v + 1)} />
    {loading ? <Spinner /> : images.length === 0 ? <p>Sản phẩm chưa có ảnh.</p> : (
      <div className="image-manager__grid">{images.map((image, index) => <article className="image-manager__item" key={image.id}>
        <ProductImage src={image.imageUrl} alt={`Ảnh ${index + 1} của ${productName || "sản phẩm"}`} />
        <p className="image-manager__url">{image.imageUrl}</p>
        <div className="image-manager__actions">
          <Link className="button button--secondary" to={`/admin/products/${productId}/images/${image.id}`}>Sửa ảnh</Link>
          <button className="button button--danger" onClick={() => setRemoving(image)}>Xóa ảnh</button>
        </div>
      </article>)}</div>
    )}
    {removing && <ConfirmDelete name="ảnh sản phẩm" busy={deleting}
      onCancel={() => setRemoving(null)} onConfirm={remove} />}
  </section>;
}

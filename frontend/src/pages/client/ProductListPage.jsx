import { useEffect, useState } from "react";
import { productService } from "@/services/productService";
import { productImageService } from "@/services/productImageService";
import ProductCard from "@/components/product/ProductCard";
import ErrorMessage, { errorText } from "@/components/common/ErrorMessage";
import Spinner from "@/components/common/Spinner";
import { notify } from "@/components/common/Toast";
export default function ProductListPage({ cart }) {
  const [products, setProducts] = useState([]);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageError, setImageError] = useState(null);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    async function fetchProducts() {
      setLoading(true);
      setError(null);
      setImageError(null);
      try {
        const [result, photos] = await Promise.allSettled([
          productService.getAll(),
          productImageService.getAll(),
        ]);
        if (!active) return;
        if (result.status === "fulfilled") setProducts(result.value);
        else {
          setError(result.reason);
          notify(errorText(result.reason, "Không thể tải danh sách sản phẩm."), "error");
        }
        if (photos.status === "fulfilled") setImages(photos.value);
        else {
          setImageError(photos.reason);
          notify(errorText(photos.reason, "Không thể tải ảnh sản phẩm."), "error");
        }
      } catch (error) {
        if (active) {
          setError(error);
          notify(errorText(error, "Không thể tải danh sách sản phẩm."), "error");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchProducts();
    return () => {
      active = false;
    };
  }, [reload]);
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="page-heading__eyebrow">Cửa hàng trực tuyến</p>
          <h1>Danh sách sản phẩm</h1>
          <p className="page-heading__description">Thiết bị công nghệ tại LunaShop.</p>
        </div>
        {!loading && !error && (
          <span className="page-heading__count">{products.length} sản phẩm</span>
        )}
      </div>
      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage
          error={error}
          context="Không thể tải danh sách sản phẩm."
          onRetry={() => setReload((value) => value + 1)}
        />
      ) : (
        <>
          {imageError && (
            <ErrorMessage
              error={imageError}
              context="Không thể tải ảnh sản phẩm."
              onRetry={() => setReload((value) => value + 1)}
            />
          )}
          {products.length === 0 ? (
            <section className="empty-state">
              <h2>Chưa có sản phẩm</h2>
              <p>Danh sách sẽ hiển thị khi cửa hàng cập nhật hàng hóa.</p>
              <button
                className="button button--secondary"
                onClick={() => setReload((value) => value + 1)}
              >
                Tải lại danh sách
              </button>
            </section>
          ) : (
            <div className="product-grid">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  imageUrl={
                    images.find((image) => image.productId === product.id)?.imageUrl
                  }
                  onAdd={cart.onAdd}
                />
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}

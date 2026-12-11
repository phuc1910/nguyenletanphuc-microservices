import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { inventoryService } from "@/services/inventoryService";
import { productService } from "@/services/productService";
import { productImageService } from "@/services/productImageService";
import Icon, { ProductImage } from "@/components/common/Icon";
import ErrorMessage, {
  errorText,
  FieldError,
  money,
} from "@/components/common/ErrorMessage";
import Spinner from "@/components/common/Spinner";
import { notify } from "@/components/common/Toast";
export default function ProductDetailPage({ cart }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [stock, setStock] = useState(null);
  const [stockError, setStockError] = useState(null);
  const [images, setImages] = useState([]);
  const [selected, setSelected] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  const valid = Number.isSafeInteger(Number(quantity)) && Number(quantity) > 0;
  useEffect(() => {
    let active = true;
    async function fetchProduct() {
      try {
        setLoading(true);
        setError(null);
        const [product, images] = await Promise.all([
          productService.getById(id),
          productImageService.getAll(),
        ]);
        if (active) {
          setProduct(product);
          setImages(images.filter((image) => image.productId === product.id));
          setSelected(0);
        }
      } catch (error) {
        if (active) {
          setError(error);
          notify(errorText(error, "Không thể tải thông tin sản phẩm."), "error");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchProduct();
    return () => {
      active = false;
    };
  }, [id, reload]);
  useEffect(() => {
    let active = true;
    inventoryService.getByProductId(id).then(data => {
      if (active) { setStock(data); setStockError(null); }
    }).catch(err => {
      if (active) { setStock(null); setStockError(err); }
    });
    return () => { active = false; };
  }, [id, reload]);
  return (
    <>
      <Link className="back-link" to="/products">
        ← Danh sách sản phẩm
      </Link>
      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage
          error={error}
          context="Không thể tải thông tin sản phẩm."
          onRetry={() => setReload((value) => value + 1)}
        />
      ) : (
        product && (
          <section className="product-detail">
            <div>
              <ProductImage src={images[selected]?.imageUrl} alt={product.name} />
              <div className="product-detail__gallery">
                {images.map((image, index) => (
                  <button
                    key={image.id}
                    className="product-detail__thumbnail"
                    aria-label={`Xem ảnh ${index + 1}`}
                    aria-pressed={selected === index}
                    onClick={() => setSelected(index)}
                  >
                    <ProductImage
                      src={image.imageUrl}
                      alt={`${product.name}, ảnh ${index + 1}`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div className="product-detail__info">
              <p className="page-heading__eyebrow">Sản phẩm #{product.id}</p>
              <h1>{product.name}</h1>
              <p className="product-detail__price">{money(product.price)}</p>
              <dl className="product-detail__facts">
                <div>
                  <dt>Số lượng có thể bán</dt>
                  <dd>{stock ? stock.available : stockError?.response?.status === 404 ? "Chưa nhập kho" : "Chưa tải được tồn kho"}</dd>
                </div>
                <div>
                  <dt>Mã danh mục</dt>
                  <dd>#{product.categoryId}</dd>
                </div>
                <div>
                  <dt>Mã thương hiệu</dt>
                  <dd>#{product.brandId}</dd>
                </div>
              </dl>
              <div className="product-detail__purchase">
                <label>
                  Số lượng
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={quantity}
                    aria-invalid={!valid}
                    aria-describedby={!valid ? "detail-quantity-error" : undefined}
                    onChange={(event) => setQuantity(event.target.value)}
                  />
                  <FieldError
                    id="detail-quantity-error"
                    message={!valid && "Vui lòng nhập số nguyên từ 1."}
                  />
                </label>
                <button
                  className="button"
                  disabled={!valid}
                  onClick={() => {
                    cart.onAdd(product, Number(quantity));
                    notify(`Đã thêm ${product.name} vào giỏ hàng.`);
                  }}
                >
                  <Icon name="cart" />
                  Thêm vào giỏ
                </button>
              </div>
              <Link to="/cart" className="back-link">
                Xem giỏ hàng →
              </Link>
            </div>
          </section>
        )
      )}
    </>
  );
}

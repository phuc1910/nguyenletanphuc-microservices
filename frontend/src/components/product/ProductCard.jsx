import { useId, useState } from "react";
import { Link } from "react-router-dom";
import Icon, { ProductImage } from "@/components/common/Icon";
import { FieldError, money } from "@/components/common/ErrorMessage";
import { notify } from "@/components/common/Toast";
export default function ProductCard({ product, imageUrl, onAdd }) {
  const [quantity, setQuantity] = useState(1);
  const [touched, setTouched] = useState(false);
  const fieldId = useId();
  const valid = Number.isSafeInteger(Number(quantity)) && Number(quantity) > 0;
  function handleAdd() {
    setTouched(true);
    if (!valid) return;
    onAdd(product, Number(quantity));
    notify(`Đã thêm ${product.name} vào giỏ hàng.`);
  }
  return (
    <article className="product-card">
      <Link
        className="product-card__image-link"
        to={`/products/${product.id}`}
        aria-label={`Xem ${product.name}`}
      >
        <ProductImage src={imageUrl} alt={product.name} />
      </Link>
      <div className="product-card__body">
        <span className="product-card__code">Mã sản phẩm #{product.id}</span>
        <h2 className="product-card__name">
          <Link to={`/products/${product.id}`}>{product.name}</Link>
        </h2>
        <p className="product-card__price">{money(product.price)}</p>
        <div className="product-card__purchase">
          <label className="product-card__quantity">
            Số lượng
            <input
              type="number"
              min="1"
              step="1"
              value={quantity}
              aria-label={`Số lượng ${product.name}`}
              aria-invalid={touched && !valid}
              aria-describedby={touched && !valid ? fieldId : undefined}
              onBlur={() => setTouched(true)}
              onChange={(event) => {
                setQuantity(event.target.value);
                setTouched(true);
              }}
            />
          </label>
          <button
            className="button product-card__add"
            type="button"
            disabled={!valid}
            onClick={handleAdd}
          >
            <Icon name="cart" />
            Thêm vào giỏ
          </button>
        </div>
        {touched && !valid && (
          <FieldError id={fieldId} message="Số lượng phải là số nguyên từ 1." />
        )}
      </div>
    </article>
  );
}

import { useState } from "react";
export function ProductImage({ src, alt, className = "product-image" }) {
  const [failed, setFailed] = useState(null);
  return (
    <span className={className}>
      {src && failed !== src ? (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(src)} />
      ) : (
        <span className="product-image__fallback">
          <Icon name="image" />
          <span>Chưa có ảnh</span>
        </span>
      )}
    </span>
  );
}
export default function Icon({ name }) {
  const paths = {
    stock: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 13 9 5 9-5M3 17.5l9 5 9-5" /></>,
    search: <><circle cx="10" cy="10" r="6.5" /><path d="m15 15 5 5" /></>,
    bell: <path d="M5 16h14l-2-3V9a5 5 0 0 0-10 0v4l-2 3Zm5 3a2 2 0 0 0 4 0" />,
    user: <><circle cx="12" cy="8" r="3.5" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></>,
    filter: <><path d="M3 7h5m4 0h9M3 17h10m4 0h4" /><circle cx="10" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-9v1" /></>,
    shop: (
      <>
        <path d="M3 10h18l-2-6H5l-2 6Z" />
        <path d="M5 10v11h14V10M9 21v-7h6v7" />
      </>
    ),
    cart: (
      <>
        <path d="M2 3h3l3 13h11l3-9H6" />
        <circle cx="9" cy="21" r="1" />
        <circle cx="18" cy="21" r="1" />
      </>
    ),
    image: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8" cy="8" r="1.5" />
        <path d="m3 17 5-5 4 4 4-6 5 7" />
      </>
    ),
    overview: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    category: (
      <>
        <path d="M3 7V4h6l2 3h10v13H3V7Z" />
      </>
    ),
    brand: (
      <>
        <path d="M3 3h8l10 10-8 8L3 11V3Z" />
        <circle cx="7.5" cy="7.5" r="1" />
      </>
    ),
    product: (
      <>
        <path d="m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 10v10M3 7l9 5 9-5M7.5 4.5l9 5" />
      </>
    ),
    order: (
      <>
        <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" />
        <path d="M9 7h6M9 11h6M9 15h4" />
      </>
    ),
    menu: <path d="M3 6h18M3 12h18M3 18h18" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    warning: (
      <>
        <path d="m12 3 10 18H2L12 3Z" />
        <path d="M12 9v5M12 17h.01" />
      </>
    ),
    arrow: <path d="m14 6 6 6-6 6M20 12H4" />,
    plus: <path d="M12 5v14M5 12h14" />,
    edit: (
      <>
        <path d="m16 3 5 5-12 12-6 1 1-6L16 3ZM13 6l5 5" />
      </>
    ),
    trash: (
      <>
        <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" />
      </>
    ),
  };
  return (
    <svg
      className="icon"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

import { Link } from "react-router-dom";
import Icon from "@/components/common/Icon";
const sections = [
  [
    "products",
    "Sản phẩm",
    "Cập nhật thông tin, giá bán, tồn kho và ảnh sản phẩm.",
    "product",
  ],
  ["categories", "Danh mục", "Sắp xếp các nhóm hàng đang kinh doanh.", "category"],
  ["brands", "Thương hiệu", "Quản lý thương hiệu của sản phẩm.", "brand"],
  ["orders", "Đơn hàng", "Xem đơn hàng, thông tin nhận hàng và giá đã chốt.", "order"],
];
export default function DashboardPage() {
  return (
    <>
      <div className="overview-intro">
        <p className="page-heading__eyebrow">Không gian làm việc</p>
        <h1>Tổng quan cửa hàng</h1>
        <p className="page-heading__description">
          Quản lý hàng hóa và đơn hàng của LunaShop.
        </p>
      </div>
      <h2>Truy cập quản lý</h2>
      <div className="overview-links">
        {sections.map(([path, title, description, icon]) => (
          <Link className="overview-links__row" key={path} to={`/admin/${path}`}>
            <Icon name={icon} />
            <div>
              <strong>{title}</strong>
              <p>{description}</p>
            </div>
            <Icon name="arrow" />
          </Link>
        ))}
      </div>
    </>
  );
}

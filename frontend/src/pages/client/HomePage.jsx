import { Link } from "react-router-dom";
import HomeProductSections from "@/components/product/HomeProductSections";
import Icon from "@/components/common/Icon";

export default function HomePage({ cart }) {
  return <>
    {/* TODO(api): Thay banner giới thiệu bằng chiến dịch khuyến mãi khi có API. */}
    <section className="shop-banner">
      <div className="shop-banner__copy">
        <h1>Thiết bị cho góc làm việc</h1>
        <p>Bàn phím, chuột, màn hình và phụ kiện công nghệ chính hãng.</p>
        <Link className="button" to="/products">Xem tất cả sản phẩm <Icon name="arrow" /></Link>
      </div>
      <ul className="shop-banner__facts" aria-label="Điểm nổi bật">
        <li><strong>Tồn kho cập nhật</strong><span>Số lượng còn hàng hiển thị ngay trên từng sản phẩm.</span></li>
        <li><strong>Theo dõi đơn hàng</strong><span>Xem trạng thái đơn và nhận thông báo khi đơn thay đổi.</span></li>
        <li><strong>Đặt hàng nhanh</strong><span>Chọn sản phẩm, điền thông tin nhận hàng và xác nhận.</span></li>
      </ul>
    </section>
    <HomeProductSections cart={cart} />
  </>;
}

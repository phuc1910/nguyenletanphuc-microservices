import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { inventoryService } from "@/services/inventoryService";
import { productService } from "@/services/productService";
import ErrorMessage, { ConfirmDelete } from "@/components/common/ErrorMessage";
import Spinner from "@/components/common/Spinner";
import { notify } from "@/components/common/Toast";

export default function InventoryPage() {
  const [rows, setRows] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  const [removing, setRemoving] = useState(null);
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [stock, products] = await Promise.all([
          inventoryService.getAll(),
          productService.getAll(),
        ]);
        if (active) {
          setRows(stock);
          setProducts(products);
        }
      } catch (err) {
        if (active) setError(err);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [reload]);
  async function remove() {
    if (deleting) return;
    setDeleting(true);
    try {
      await inventoryService.delete(removing.id);
      setRemoving(null);
      setReload((v) => v + 1);
      notify("Đã xóa dòng kho.");
    } catch (err) {
      setError(err);
      setRemoving(null);
    } finally {
      setDeleting(false);
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="page-heading__eyebrow">Hàng hóa / Kho</p>
          <h1>Quản lý kho</h1>
          <p className="muted">
            Tồn có thể bán = tồn thực tế − số lượng đang giữ cho đơn hàng.
          </p>
        </div>
        <div className="form-actions">
          <button
            className="button button--secondary"
            onClick={() => setReload((v) => v + 1)}
          >
            Tải lại
          </button>
          <Link className="button" to="/admin/inventory/create">
            Thêm sản phẩm vào kho
          </Link>
        </div>
      </div>
      <ErrorMessage error={error} onRetry={() => setReload((v) => v + 1)} />
      {loading ? (
        <Spinner />
      ) : (
        <section className="table-panel">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th>Tồn thực tế</th>
                  <th>Đang giữ</th>
                  <th>Có thể bán</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan="5">
                      Chưa có dữ liệu kho. Thêm sản phẩm hoặc khởi tạo tồn từ dữ
                      liệu Lab 3.
                    </td>
                  </tr>
                ) : (
                  rows.map((row) => (
                    <tr key={row.id}>
                      <td>
                        {products.find((p) => p.id === row.productId)?.name ||
                          `Sản phẩm #${row.productId}`}
                      </td>
                      <td>{row.onHand}</td>
                      <td>{row.reserved}</td>
                      <td>{row.available}</td>
                      <td>
                        <div className="form-actions">
                          <Link to={`/admin/inventory/${row.id}`}>
                            Chi tiết / sửa
                          </Link>
                          <Link to={`/admin/inventory/${row.id}/receive`}>
                            Nhập hàng
                          </Link>
                          <button
                            className="button button--text"
                            onClick={() => setRemoving(row)}
                            disabled={row.onHand !== 0 || row.reserved !== 0}
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {removing && (
        <ConfirmDelete
          name={`dòng kho #${removing.id}`}
          busy={deleting}
          onCancel={() => setRemoving(null)}
          onConfirm={remove}
        />
      )}
    </>
  );
}

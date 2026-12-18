import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Pagination from "@/components/common/Pagination";
import { inventoryService } from "@/services/inventoryService";
import { productService } from "@/services/productService";
import ErrorMessage, { ConfirmDelete } from "@/components/common/ErrorMessage";
import TableSkeleton from "@/components/common/TableSkeleton";
import { notify } from "@/components/common/Toast";

export default function InventoryPage() {
  const [search, setSearch] = useSearchParams();
  const stockFilter = search.get("stock") || "";
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [importing, setImporting] = useState(false);
  const [rows, setRows] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  const [removing, setRemoving] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const productNames = new Map(products.map(product => [product.id, product.name]));
  const filtered = rows.filter(row => {
    const text = `${row.productId} ${productNames.get(row.productId) || ""}`.toLocaleLowerCase("vi");
    const matches = !stockFilter || (stockFilter === "out" && row.available === 0)
      || (stockFilter === "low" && row.available > 0 && row.available <= 5)
      || (stockFilter === "held" && row.reserved > 0);
    return matches && text.includes(query.trim().toLocaleLowerCase("vi"));
  });
  const totalPages = Math.ceil(filtered.length / 12);
  const currentPage = Math.min(page, Math.max(0, totalPages - 1));
  const visible = filtered.slice(currentPage * 12, currentPage * 12 + 12);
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
  async function importStock() {
    if (importing) return;
    if (!window.confirm("Khởi tạo tồn cho sản phẩm chưa có dòng kho? Tồn đã có được giữ nguyên.")) return;
    setImporting(true);
    try { await inventoryService.importProducts(); setReload(v => v + 1); notify("Đã khởi tạo tồn qua Product API."); }
    catch (err) { setError(err); }
    finally { setImporting(false); }
  }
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
    <div className="inventory-page">
      <div className="page-heading">
        <div>
          <p className="page-heading__eyebrow">Hàng hóa / Kho</p>
          <h1>Quản lý kho</h1>
          <p className="muted">
            Tồn có thể bán = tồn thực tế − số lượng đang giữ cho đơn hàng.
          </p>
        </div>
        <div className="inventory-page__toolbar">
          <button className="button button--secondary" disabled={importing || loading} onClick={importStock}>{importing ? "Đang khởi tạo..." : "Khởi tạo tồn từ sản phẩm"}</button>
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
      <div className="list-filters">
        <label>Tên / mã sản phẩm<input placeholder="Tìm sản phẩm trong kho..." value={query} maxLength={200} onChange={e => { setQuery(e.target.value); setPage(0); }} /></label>
        <label>Tồn kho<select value={stockFilter} onChange={e => {
          const next = new URLSearchParams(search);
          if (e.target.value) next.set("stock", e.target.value); else next.delete("stock");
          setSearch(next); setPage(0);
        }}><option value="">Tất cả</option><option value="out">Hết hàng</option>
          <option value="low">Sắp hết (còn từ 1 đến 5)</option><option value="held">Đang giữ cho đơn hàng</option></select></label>
      </div>
      {loading ? (
        <TableSkeleton />
      ) : !error && (
        <section className="table-panel">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th className="data-table__number">Tồn thực tế</th>
                  <th className="data-table__number">Đang giữ</th>
                  <th className="data-table__number">Có thể bán</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan="5">
                      Không có dòng kho phù hợp. <Link to="/admin/inventory/create">Thêm sản phẩm vào kho</Link>
                    </td>
                  </tr>
                ) : (
                  visible.map((row) => (
                    <tr key={row.id}>
                      <td>
                        {products.find((p) => p.id === row.productId)?.name ||
                          `Sản phẩm #${row.productId}`}
                      </td>
                      <td className="data-table__number">{row.onHand}</td>
                      <td className="data-table__number">{row.reserved}</td>
                      <td className="data-table__number"><span className={`status-label ${row.available === 0 ? "status-label--danger" : row.available <= 5 ? "status-label--warning" : "status-label--success"}`}>{row.available}</span></td>
                      <td>
                        <div className="data-table__actions inventory-page__row-actions">
                          <Link className="button button--text" to={`/admin/inventory/${row.id}`}>
                            Chi tiết / sửa
                          </Link>
                          <Link className="button button--text" to={`/admin/inventory/${row.id}/receive`}>
                            Nhập hàng
                          </Link>
                          <button
                            className="button button--danger"
                            onClick={() => setRemoving(row)}
                            disabled={row.onHand !== 0 || row.reserved !== 0}
                            title={row.onHand !== 0 || row.reserved !== 0 ? "Chỉ xóa dòng kho khi tồn thực tế và số lượng đang giữ đều bằng 0" : "Xóa dòng kho"}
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
      {!error && !loading && <Pagination page={currentPage} totalPages={totalPages} total={filtered.length} onChange={setPage} disabled={loading} />}
      {removing && (
        <ConfirmDelete
          name={`dòng kho #${removing.id}`}
          busy={deleting}
          onCancel={() => setRemoving(null)}
          onConfirm={remove}
        />
      )}
    </div>
  );
}

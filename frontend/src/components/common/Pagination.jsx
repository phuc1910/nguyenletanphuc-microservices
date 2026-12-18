export default function Pagination({ page, totalPages, total, pageSize = 12, onChange, disabled = false }) {
  return (
    <nav className="form-actions pagination" aria-label="Phân trang">
      <span className="muted">Hiển thị {total ? page * pageSize + 1 : 0}–{Math.min((page + 1) * pageSize, total)} / {total}</span>
      <button className="button button--secondary" disabled={disabled || page === 0} onClick={() => onChange(page - 1)}>Trang trước</button>
      <button className="button button--secondary" disabled={disabled || page + 1 >= totalPages} onClick={() => onChange(page + 1)}>Trang sau</button>
    </nav>
  );
}

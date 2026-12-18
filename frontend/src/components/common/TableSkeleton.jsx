export default function TableSkeleton() {
  return <div className="table-skeleton" role="status" aria-label="Đang tải danh sách">
    {[0, 1, 2, 3].map(row => <i aria-hidden="true" key={row} />)}
  </div>;
}

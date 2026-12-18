import TableSkeleton from "@/components/common/TableSkeleton";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Pagination from "@/components/common/Pagination";
import { categoryService } from "@/services/categoryService";
import ErrorMessage, {
  ConfirmDelete,
  errorText,
  FieldError,
  validate,
} from "@/components/common/ErrorMessage";
import Icon from "@/components/common/Icon";
import Spinner from "@/components/common/Spinner";
import { notify } from "@/components/common/Toast";

export function AdminCrud({ title, description, service, columns, detail = false, statuses = null, statusKey = "status" }) {
  const { pathname } = useLocation();
  const [search, setSearch] = useSearchParams();
  const status = search.get(statusKey) || "";
  const [result, setResult] = useState({ content: [], totalElements: 0, totalPages: 0 });
  const [page, setPage] = useState(0);
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  const [removing, setRemoving] = useState(null);
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true); setError(null);
      try {
        let data;
        if (service.getPage) data = await service.getPage({ q: query, [statusKey]: status || undefined, page, size: 12 });
        else {
          const all = await service.getAll();
          const found = all.filter(row => Object.values(row).join(" ").toLocaleLowerCase("vi").includes(query.toLocaleLowerCase("vi")));
          data = { content: found.slice(page * 12, page * 12 + 12), totalElements: found.length, totalPages: Math.ceil(found.length / 12) };
        }
        if (active) {
          if (page > 0 && data.totalPages <= page) setPage(Math.max(0, data.totalPages - 1));
          else setResult(data);
        }
      } catch (err) { if (active) setError(err); }
      finally { if (active) setLoading(false); }
    }
    load(); return () => { active = false; };
  }, [service, query, status, statusKey, page, reload]);
  const createLabel = "Thêm " + title.toLocaleLowerCase("vi");
  async function remove() {
    if (deleting) return;
    setDeleting(true);
    try { await service.delete(removing.id); setRemoving(null); setReload(v => v + 1); notify("Đã xóa bản ghi."); }
    catch (err) { setError(err); setRemoving(null); }
    finally { setDeleting(false); }
  }
  return <>
    <div className="page-heading"><div><h1>{title}</h1><p className="muted">{description}</p></div>
      <Link className="button" to={`${pathname}/create`}><Icon name="plus" />{createLabel}</Link></div>
    <form className="list-filters" onSubmit={e => { e.preventDefault(); setPage(0); setQuery(input.trim()); }}>
      <label>Tìm kiếm<input value={input} maxLength={200} placeholder={`Tìm ${title.toLocaleLowerCase("vi")}`}
        onChange={e => setInput(e.target.value)} /></label>
      {statuses && <label>Trạng thái<select value={status} onChange={e => {
        const next = new URLSearchParams(search);
        if (e.target.value) next.set(statusKey, e.target.value); else next.delete(statusKey);
        setPage(0); setSearch(next);
      }}><option value="">Tất cả</option>{statuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>}
      <button className="button" type="submit">Tìm kiếm</button>
      <button className="button button--secondary" type="button" disabled={loading} onClick={() => setReload(v => v + 1)}>Tải lại</button>
    </form>
    <ErrorMessage error={error} onRetry={() => setReload(v => v + 1)} />
    {loading ? <TableSkeleton /> : !error && <section className="table-panel"><div className="table-scroll">
      <table className="data-table"><thead><tr>{columns.map(c => <th key={c.key} className={c.number ? "data-table__number" : undefined}>{c.label}</th>)}<th>Thao tác</th></tr></thead>
        <tbody>{result.content.length === 0 ? <tr><td colSpan={columns.length + 1}>Không có dữ liệu phù hợp. <Link to={`${pathname}/create`}>{createLabel}</Link></td></tr> : result.content.map(row => <tr key={row.id}>
          {columns.map((c, index) => <td key={c.key} className={c.number ? "data-table__number" : undefined}>
            {index === 0 ? <Link to={`${pathname}/${row.id}`}>#{row.id}</Link> : c.render ? c.render(row) : String(row[c.key] ?? "—")}
          </td>)}
          <td><div className="data-table__actions">
            {detail && <Link className="button button--text" to={`${pathname}/${row.id}`}>Xem</Link>}
            <Link className="button button--secondary" to={`${pathname}/${row.id}?edit=1`}>Sửa</Link>
            <button className="button button--danger" onClick={() => setRemoving(row)}>Xóa</button>
          </div></td>
        </tr>)}</tbody>
      </table></div></section>}
    {!loading && !error && <Pagination page={page} totalPages={result.totalPages} total={result.totalElements} onChange={setPage} disabled={loading} />}
    {removing && <ConfirmDelete name={removing.name || `bản ghi #${removing.id}`} busy={deleting}
      onCancel={() => setRemoving(null)} onConfirm={remove} />}
  </>;
}

export default function CategoryForm({
  id,
  onDone,
  onCancel,
  service = categoryService,
  title = "danh mục",
  basePath = "/admin/categories",
}) {
  const navigate = useNavigate();
  const busy = useRef(false);
  const hasParent = service === categoryService;
  const [parents, setParents] = useState([]);
  const [form, setForm] = useState({ name: "", description: "", parentId: "" });
  const [loading, setLoading] = useState(Boolean(id) || hasParent);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [errors, setErrors] = useState({});
  const [reload, setReload] = useState(0);
  const rules = {
    name: { label: "tên " + title, required: true, max: 200 },
    description: { max: 255 },
  };
  useEffect(() => {
    if (!id && !hasParent) return;
    let active = true;
    async function fetchData() {
      setLoading(true);
      setLoadError(null);
      try {
        const [data, options] = await Promise.all([
          id ? service.getById(id) : Promise.resolve(null),
          hasParent ? categoryService.getAll() : Promise.resolve([]),
        ]);
        if (active) {
          setParents(options);
          if (data) setForm({ name: data.name, description: data.description || "", parentId: data.parentId ?? "" });
        }
      } catch (error) {
        if (active) {
          setLoadError(error);
          notify(errorText(error, `Không thể tải ${title}.`), "error");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchData();
    return () => {
      active = false;
    };
  }, [id, reload, service, title, hasParent]);
  const parentMap = new Map(parents.map(item => [item.id, item]));
  const parentOptions = parents.filter(item => {
    const visited = new Set();
    let current = item;
    while (current) {
      if (current.id === Number(id) || visited.has(current.id)) return false;
      visited.add(current.id);
      current = parentMap.get(current.parentId);
    }
    return true;
  });
  function back() {
    if (onCancel) onCancel();
    else navigate(basePath);
  }
  function handleChange(event) {
    const { name, value } = event.target;
    const next = { ...form, [name]: value };
    setForm(next);
    setErrors((current) => ({ ...current, [name]: validate(next, rules)[name] }));
  }
  async function handleSubmit(event) {
    event.preventDefault();
    const found = validate(form, rules);
    setErrors(found);
    if (busy.current || loading || loadError || Object.keys(found).length) return;
    try {
      busy.current = true;
      setSaving(true);
      setError(null);
      const data = {
        name: form.name.trim(),
        description: form.description.trim(),
        ...(hasParent ? { parentId: form.parentId === "" ? null : Number(form.parentId) } : {}),
      };
      if (id) await service.update(id, data);
      else await service.create(data);
      notify(`Đã ${id ? "cập nhật" : "thêm"} ${title}.`);
      if (onDone) onDone();
      else navigate(basePath);
    } catch (error) {
      setError(error);
      notify(errorText(error, `Không thể lưu ${title}.`), "error");
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  return (
    <>
      <button
        type="button"
        className="button button--text back-link"
        disabled={saving}
        onClick={back}
      >
        ← Quay lại danh sách
      </button>
      <div className="page-heading">
        <div>
          <p className="page-heading__eyebrow">Hàng hóa / {title}</p>
          <h1>
            {id ? "Sửa " : "Thêm "}
            {title}
          </h1>
          <p className="page-heading__description">
            Trường có dấu * là thông tin bắt buộc.
          </p>
        </div>
      </div>
      {loading ? (
        <Spinner />
      ) : loadError ? (
        <ErrorMessage
          error={loadError}
          context={`Không thể tải ${title}.`}
          onRetry={() => setReload((value) => value + 1)}
        />
      ) : (
        <section className="content-panel form-panel">
          <ErrorMessage error={error} context={`Không thể lưu ${title}.`} />
          <form noValidate onSubmit={handleSubmit}>
            <fieldset disabled={saving}>
              <label>
                Tên {title} *
                <input
                  name="name"
                  required
                  maxLength={200}
                  value={form.name}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "record-name-error" : undefined}
                />
                <FieldError id="record-name-error" message={errors.name} />
              </label>
              {hasParent && <label>
                Danh mục cha
                <select name="parentId" value={form.parentId} onChange={handleChange}>
                  <option value="">Không có (danh mục gốc)</option>
                  {parentOptions.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
                <span className="muted">Để trống nếu đây là danh mục gốc.</span>
              </label>}
              <label>
                Mô tả
                <textarea
                  name="description"
                  maxLength={255}
                  value={form.description}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.description)}
                />
                <FieldError message={errors.description} />
              </label>
              <div className="form-actions">
                <button className="button" type="submit">
                  {saving ? <Spinner inline label="Đang lưu…" /> : "Lưu " + title}
                </button>
                <button type="button" className="button button--secondary" onClick={back}>
                  Hủy
                </button>
              </div>
            </fieldset>
          </form>
        </section>
      )}
    </>
  );
}

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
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

export function AdminCrud({ title, description, service, columns, Form, Detail }) {
  const FormComponent = Form;
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  const [view, setView] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const busy = useRef(false);
  useEffect(() => {
    let active = true;
    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const data = await service.getAll();
        if (active) setRows(data);
      } catch (error) {
        if (active) {
          setError(error);
          notify(
            errorText(error, `Không thể tải danh sách ${title.toLocaleLowerCase("vi")}.`),
            "error",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchData();
    return () => {
      active = false;
    };
  }, [service, reload, title]);
  function returnToList(refresh = false) {
    setView(null);
    if (refresh) setReload((value) => value + 1);
  }
  async function handleDelete() {
    if (busy.current) return;
    try {
      busy.current = true;
      setDeleting(true);
      await service.delete(removing.id);
      setRows((current) => current.filter((row) => row.id !== removing.id));
      notify(`Đã xóa ${removing.name || "đơn hàng #" + removing.id}.`);
      setRemoving(null);
    } catch (error) {
      notify(errorText(error, "Không thể xóa bản ghi."), "error");
    } finally {
      busy.current = false;
      setDeleting(false);
    }
  }
  if (view) {
    if (view.type === "detail" && Detail)
      return (
        <Detail
          key={view.id}
          recordId={view.id}
          startEditing={false}
          onDone={() => returnToList(true)}
          onCancel={() => returnToList()}
        />
      );
    if (view.type === "edit" && Detail)
      return (
        <Detail
          key={view.id}
          recordId={view.id}
          startEditing
          onDone={() => returnToList(true)}
          onCancel={() => returnToList()}
        />
      );
    return (
      <FormComponent
        key={view.id || "create"}
        id={view.id}
        onDone={() => returnToList(true)}
        onCancel={() => returnToList()}
      />
    );
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="page-heading__eyebrow">Quản lý cửa hàng</p>
          <h1>{title}</h1>
          <p className="page-heading__description">{description}</p>
        </div>
        <button
          className="button"
          disabled={loading}
          onClick={() => setView({ type: "create" })}
        >
          <Icon name="plus" />
          Thêm mới
        </button>
      </div>
      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage
          error={error}
          context={`Không thể tải danh sách ${title.toLocaleLowerCase("vi")}.`}
          onRetry={() => setReload((value) => value + 1)}
        />
      ) : rows.length === 0 ? (
        <section className="empty-state">
          <h2>Chưa có {title.toLocaleLowerCase("vi")}</h2>
          <p>Thêm bản ghi đầu tiên để bắt đầu quản lý.</p>
          <button className="button" onClick={() => setView({ type: "create" })}>
            <Icon name="plus" />
            Thêm mới
          </button>
        </section>
      ) : (
        <section className="table-panel">
          <div className="table-panel__toolbar">
            <strong>Danh sách {title.toLocaleLowerCase("vi")}</strong>
            <span className="muted">{rows.length} bản ghi</span>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th
                      className={column.number ? "data-table__number" : undefined}
                      key={column.key}
                      scope="col"
                    >
                      {column.label}
                    </th>
                  ))}
                  <th scope="col">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr className="data-table__row" key={row.id}>
                    {columns.map((column, index) => (
                      <td
                        key={column.key}
                        className={
                          column.number
                            ? "data-table__number"
                            : column.key === "name"
                              ? "data-table__name"
                              : undefined
                        }
                      >
                        {index === 0 ? (
                          <button
                            className="button button--text data-table__code"
                            onClick={() =>
                              setView({ type: Detail ? "detail" : "edit", id: row.id })
                            }
                          >
                            #{row.id}
                          </button>
                        ) : column.render ? (
                          column.render(row)
                        ) : (
                          String(row[column.key] ?? "—")
                        )}
                      </td>
                    ))}
                    <td>
                      <div className="data-table__actions">
                        {Detail && (
                          <button
                            className="button button--text"
                            onClick={() => setView({ type: "detail", id: row.id })}
                          >
                            Xem
                          </button>
                        )}
                        <button
                          className="button button--secondary"
                          onClick={() => setView({ type: "edit", id: row.id })}
                        >
                          Sửa
                        </button>
                        <button
                          className="button button--danger"
                          onClick={() => setRemoving(row)}
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {removing && (
        <ConfirmDelete
          name={removing.name || `đơn hàng #${removing.id}`}
          busy={deleting}
          onCancel={() => setRemoving(null)}
          onConfirm={handleDelete}
        />
      )}
    </>
  );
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
  const [form, setForm] = useState({ name: "", description: "" });
  const [loading, setLoading] = useState(Boolean(id));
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
    if (!id) return;
    let active = true;
    async function fetchData() {
      setLoading(true);
      setLoadError(null);
      try {
        const data = await service.getById(id);
        if (active) setForm({ name: data.name, description: data.description || "" });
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
  }, [id, reload, service, title]);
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
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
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

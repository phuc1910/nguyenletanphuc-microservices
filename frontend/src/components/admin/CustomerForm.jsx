import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { customerService } from "@/services/customerService";
import ErrorMessage from "@/components/common/ErrorMessage";
import Spinner from "@/components/common/Spinner";
import { notify } from "@/components/common/Toast";

export default function CustomerForm({ id, profile = false }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", active: true });
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [loaded, setLoaded] = useState(!id);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    if (!id) return;
    let active = true;
    customerService.getById(id).then(data => {
      if (active) { setForm(data); setLoaded(true); setError(null); }
    }).catch(err => { if (active) setError(err); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, reload]);
  async function submit(event) {
    event.preventDefault();
    if (saving || !loaded) return;
    setSaving(true); setError(null);
    try {
      const data = { ...form, name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), address: form.address.trim() };
      if (id) await customerService.update(id, data);
      else await customerService.create(data);
      notify("Đã lưu thông tin khách hàng.");
      if (!profile) navigate("/admin/customers");
    } catch (err) { setError(err); }
    finally { setSaving(false); }
  }
  return (
    <>
      {!profile && <Link className="back-link" to="/admin/customers">← Danh sách khách hàng</Link>}
      <div className="page-heading"><h1>{profile ? "Thông tin tài khoản" : id ? "Sửa khách hàng" : "Thêm khách hàng"}</h1></div>
      <ErrorMessage error={error} onRetry={() => setReload(v => v + 1)} />
      {loading ? <Spinner /> : <section className="content-panel form-panel">
        {profile && <p className="muted">Tài khoản giả lập dùng cho nghiệp vụ Lab 5.</p>}
        <form onSubmit={submit}><fieldset disabled={saving || !loaded}>
          <div className="form-grid">{[
            ["name", "Họ tên", "text", 200], ["email", "Email", "email", 254], ["phone", "Số điện thoại", "tel", 15],
          ].map(([name, label, type, max]) => <label key={name}>{label} *
            <input name={name} type={type} maxLength={max} required value={form[name]}
              pattern={name === "phone" ? "\\+?[0-9]{8,15}" : undefined}
              onChange={e => setForm({ ...form, [name]: e.target.value })} />
          </label>)}</div>
          <label>Địa chỉ *<textarea required maxLength={500} value={form.address}
            onChange={e => setForm({ ...form, address: e.target.value })} /></label>
          {!profile && <label>Trạng thái<select value={String(form.active)}
            onChange={e => setForm({ ...form, active: e.target.value === "true" })}>
            <option value="true">Hoạt động</option><option value="false">Ngừng hoạt động</option>
          </select></label>}
          <div className="form-actions"><button className="button">{saving ? "Đang lưu…" : "Lưu thông tin"}</button>
            {!profile && <Link className="button button--secondary" to="/admin/customers">Hủy</Link>}</div>
        </fieldset></form>
      </section>}
    </>
  );
}

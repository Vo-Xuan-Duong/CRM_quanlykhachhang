import * as   React from "react";
import styles from "./EmploForm.module.css"
function UserFormModal({
  open,
  initial,
  onClose,
  onSubmit,               // async (payload) => Promise<void>
  rolesCatalog = [],      // [{id: 1, name: 'ADMIN'}, ...]
}) {
  const [form, setForm] = React.useState(initial || {});
  const [saving, setSaving] = React.useState(false);
  const isEdit = !!initial?.id;

  React.useEffect(() => {
    const src = initial || {};
    setForm({
      fullName: src.fullName ?? src.name ?? "",
      email: src.email ?? "",
      phone: src.phone ?? "",
      role: src.role ?? src.position ?? "",
      isActive: typeof src.isActive === "boolean" ? src.isActive : (src.status ? src.status === "active" : true),
      username: src.username ?? "",
      password: "", // không fill lại khi edit
      roleIds: Array.isArray(src.roleIds) ? src.roleIds.map(Number) : [],
    });
  }, [initial, open]);

  if (!open) return null;

  const handleChange = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const toggleRoleId = (id) => {
    setForm((f) => {
      const set = new Set(f.roleIds ?? []);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      return { ...f, roleIds: [...set] };
    });
  };

  const validate = () => {
    if (!String(form.fullName).trim()) return "Vui lòng nhập họ tên";
    if (!String(form.email).trim()) return "Vui lòng nhập email";
    if (!String(form.username).trim()) return "Vui lòng nhập username";
    if (!isEdit && String(form.password).trim().length < 6) return "Mật khẩu ít nhất 6 ký tự";
    return null;
  };

  const submit = async (e) => {
    e?.preventDefault?.();
    const msg = validate();
    if (msg) { alert(msg); return; }
    setSaving(true);
    try {
      // payload theo đúng schema BE
      const payload = {
        fullName: String(form.fullName).trim(),
        email: String(form.email).trim(),
        phone: String(form.phone).trim(),
        role: String(form.role).trim(),
        isActive: !!form.isActive,
        username: String(form.username).trim(),
        // password: chỉ gửi khi CREATE hoặc khi user có nhập để đổi
        ...(isEdit
          ? (form.password ? { password: String(form.password) } : {})
          : { password: String(form.password) }),
        roleIds: Array.isArray(form.roleIds) ? form.roleIds.map(Number) : [],
      };

      await onSubmit(payload);
      onClose?.();
    } catch (err) {
      console.error("Save user failed:", err?.response?.data || err);
      alert(
        typeof err?.response?.data === "string"
          ? err.response.data
          : err?.message || "Lưu thất bại"
      );
    } finally {
      setSaving(false);
    }
  };

  // UI đơn giản; bạn có thể thay class cho khớp CSS của bạn
  return (
    <div className={styles["emp-modal"]} onMouseDown={(e) => {
      if (e.target.classList?.contains("emp-modal")) onClose?.();
    }}>
      <form className={styles["emp-dialog"]} onSubmit={submit}>
        <div className={styles["emp-dialog__head"]}>
          <h3>{isEdit ? "Cập nhật nhân viên" : "Thêm nhân viên"}</h3>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Đóng</button>
        </div>

        <div className={styles["emp-dialog__body"]}>
          <div className={styles["grid-2"]}>
            <div className={styles["field"]}>
              <label>Họ tên *</label>
              <input
                value={form.fullName ?? ""}
                onChange={(e) => handleChange("fullName", e.target.value)}
                placeholder="VD: Nguyễn Văn A"
              />
            </div>
            <div className={styles["field"]}>
              <label>Email *</label>
              <input
                type="email"
                value={form.email ?? ""}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="name@example.com"
              />
            </div>
          </div>

          <div className={styles["grid-2"]}>
            <div className={styles["field"]}>
              <label>Số điện thoại</label>
              <input
                value={form.phone ?? ""}
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder="09xx..."
              />
            </div>
            <div className={styles["field"]}>
              <label>Chức danh (role)</label>
              <select
                id="role"
                value={form.role ?? ""}
                onChange={(e) => handleChange("role", e.target.value)}
                required
              >
                <option value="" disabled>-- Chọn vai trò --</option>
                <option value="EMPLOYEE">EMPLOYEE</option>
                <option value="ADMIN">ADMIN</option>
                <option value="MANAGER">MANAGER</option>
                <option value="SALES">SALES</option>
                <option value="TECHNICIAN">TECHNICIAN</option>
                <option value="STAFF">STAFF</option>
                <option value="PRODUCT_MANAGER">PRODUCT MANAGER</option>
                <option value="CASHIER">CASHIER</option>

              </select>
            </div>
          </div>

          <div className={styles["grid-2"]}>
            <div className={styles["field"]}>
              <label>Username *</label>
              <input
                value={form.username ?? ""}
                onChange={(e) => handleChange("username", e.target.value)}
                placeholder="username đăng nhập"
              />
            </div>
            <div className={styles["field"]}>
              <label>{isEdit ? "Đổi mật khẩu (tuỳ chọn)" : "Mật khẩu *"}</label>
              <input
                type="password"
                value={form.password ?? ""}
                onChange={(e) => handleChange("password", e.target.value)}
                placeholder={isEdit ? "Để trống nếu không đổi" : "ít nhất 6 ký tự"}
              />
            </div>
          </div>

          <div className={styles["field"]}>
            <label>Trạng thái</label>
            <label className={styles["switch"]}>
              <input
                type="checkbox"
                checked={!!form.isActive}
                onChange={(e) => handleChange("isActive", e.target.checked)}
              />
              <span className={styles["switch-slider"]} />
              <span style={{ marginLeft: 8 }}>{form.isActive ? "Active" : "Inactive"}</span>
            </label>
          </div>

          <div className={styles["field"]}>
            <label>Role IDs</label>
            {rolesCatalog.length > 0 ? (
              <div className={styles["role-grid"]}>
                {rolesCatalog.map((r) => (
                  <label key={r.id} className={styles["role-chip"]}>
                    <input
                      type="checkbox"
                      checked={form.roleIds?.includes(Number(r.id))}
                      onChange={() => toggleRoleId(Number(r.id))}
                    />
                    <span>{r.name || r.code || r.id}</span>
                  </label>
                ))}
              </div>
            ) : (
              <input
                value={(form.roleIds || []).join(",")}
                onChange={(e) =>
                  handleChange(
                    "roleIds",
                    e.target.value
                      .split(",")
                      .map((v) => v.trim())
                      .filter(Boolean)
                      .map((v) => Number(v))
                      .filter((n) => !Number.isNaN(n))
                  )
                }
                placeholder="Nhập ID, cách nhau bằng dấu phẩy. VD: 1,2,3"
              />
            )}
          </div>
        </div>

        <div className={styles["emp-dialog__foot"]}>
          <button type="button" className={styles["btn"]} onClick={onClose}>Hủy</button>
          <button className={`${styles["btn"]} ${styles["btn-primary"]}`} disabled={saving}>
            {saving ? "Đang lưu..." : "Lưu"}
          </button>
        </div>
      </form>
    </div>
  );
}
export default UserFormModal;
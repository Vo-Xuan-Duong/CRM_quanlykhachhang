
import React, { useState } from "react";
import api from "../../api/customize-axios";

export default function WarrantyCreateForm({ onSuccess }) {
  const [form, setForm] = useState({
    imei: "",
    phone: ""
  });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [success, setSuccess] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  }

  function handleReset() {
    setForm({ imei: "", phone: "" });
    setErr("");
    setSuccess("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true); setErr(""); setSuccess("");
    try {
      // Gửi tra cứu bảo hành (ví dụ, có thể đổi thành tạo mới nếu cần)
      // await api.post("/api/v1/warranties/lookup", form);
      setSuccess("Đã tra cứu thành công (demo)");
      onSuccess && onSuccess();
    } catch (e) {
      setErr(e?.response?.data?.message || e?.message || "Lỗi tra cứu");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="warranty-form" onSubmit={handleSubmit} style={{ background: "#fafafa", borderRadius: 16, padding: 24, boxShadow: "0 2px 8px #0001", maxWidth: 700, margin: "0 auto" }}>
      <div style={{ marginBottom: 16 }}>
        <label style={{ fontWeight: 500 }}>IMEI / Serial</label>
        <input
          name="imei"
          value={form.imei}
          onChange={handleChange}
          required
          minLength={14}
          maxLength={16}
          placeholder="Nhập IMEI (14–16 ký tự)"
          style={{ width: "100%", padding: 12, borderRadius: 10, border: "1px solid #eee", marginTop: 4 }}
        />
      </div>
      <div style={{ marginBottom: 16 }}>
        <label style={{ fontWeight: 500 }}>Số điện thoại khách hàng (tuỳ chọn)</label>
        <input
          name="phone"
          value={form.phone}
          onChange={handleChange}
          placeholder="VD: 0912xxxxxx"
          style={{ width: "100%", padding: 12, borderRadius: 10, border: "1px solid #eee", marginTop: 4 }}
        />
        <div style={{ color: "#888", fontSize: 13, marginTop: 4 }}>Có thể dùng SĐT để tra nhanh lịch sử thiết bị.</div>
      </div>
      <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
        <button type="submit" className="btn btn--primary" disabled={loading} style={{ minWidth: 100 }}>{loading ? "Đang tra cứu..." : "Tra cứu"}</button>
        <button type="button" className="btn" onClick={handleReset}>Làm mới</button>
      </div>
      {err && <div className="alert alert--error" style={{ marginTop: 12 }}>{err}</div>}
      {success && <div className="alert alert--success" style={{ marginTop: 12 }}>{success}</div>}
      <div style={{ textAlign: "center", margin: "40px 0 0 0", color: "#666" }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>🔍</div>
        <div style={{ fontWeight: 500, fontSize: 18 }}>Nhập IMEI hoặc SĐT để tra bảo hành</div>
        <div style={{ fontSize: 14, color: "#888" }}>Hỗ trợ quét QR/Barcode để điền nhanh.</div>
      </div>
    </form>
  );
}

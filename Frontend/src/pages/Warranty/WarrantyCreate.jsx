import React, { useState } from "react";
import { Save, Loader2, Calendar, User, Package, FileText } from "lucide-react";
import { createWarranty } from "../../api/warranties";

const DEFAULT_FORM = {
  customerId: "",
  serialUnitId: "",
  startDate: "",
  months: "",
  notes: "",
};

export default function WarrantyCreate({ onCreated }) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const setField = (name, value) => {
    setForm((s) => ({ ...s, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const validate = () => {
    const e = {};
    // ID phải là số dương
    const cid = Number(form.customerId);
    const sid = Number(form.serialUnitId);
    const months = Number(form.months);

    if (!cid || cid <= 0) e.customerId = "Vui lòng nhập customerId > 0";
    if (!sid || sid <= 0) e.serialUnitId = "Vui lòng nhập serialUnitId > 0";

    if (!form.startDate) e.startDate = "Chọn ngày bắt đầu bảo hành";
    // months >= 1
    if (!months || months < 1 || !Number.isInteger(months)) {
      e.months = "Số tháng phải là số nguyên ≥ 1";
    }

    return e;
    // notes: tùy chọn
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    const vErr = validate();
    if (Object.keys(vErr).length > 0) {
      setErrors(vErr);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        customerId: Number(form.customerId),
        serialUnitId: Number(form.serialUnitId),
        startDate: form.startDate, // YYYY-MM-DD
        months: Number(form.months),
        notes: (form.notes || "").trim(),
      };

      const res = await createWarranty(payload);
      // thông báo nhanh
      alert("Tạo bảo hành thành công!");
      // reset form
      setForm(DEFAULT_FORM);
      // callback cho parent nếu có
      onCreated?.(res);
    } catch (err) {
      const status = err?.response?.status;
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        "Lỗi không xác định";
      if (status === 400) {
        alert("Dữ liệu không hợp lệ: " + msg);
      } else if (status === 404) {
        alert("Không tìm thấy đối tượng liên quan: " + msg);
      } else {
        alert(`Server error (${status || 500}): ` + msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="warranty-create-container" style={styles.card}>
      <form onSubmit={handleSubmit} className="form-grid" style={styles.formGrid}>
        {/* Customer ID */}
        <label style={styles.label}>
          <span className="label-text" style={styles.labelText}><User size={16} style={styles.icon} /> Customer ID</span>
          <input
            type="number"
            min={1}
            value={form.customerId}
            onChange={(e) => setField("customerId", e.target.value)}
            placeholder="VD: 123"
            className={errors.customerId ? "error-input" : ""}
            style={{ ...styles.input, ...(errors.customerId ? styles.inputError : {}) }}
          />
          {errors.customerId && <div className="error" style={styles.error}>{errors.customerId}</div>}
        </label>

        {/* Serial Unit ID */}
        <label style={styles.label}>
          <span className="label-text" style={styles.labelText}><Package size={16} style={styles.icon} /> Serial Unit ID</span>
          <input
            type="number"
            min={1}
            value={form.serialUnitId}
            onChange={(e) => setField("serialUnitId", e.target.value)}
            placeholder="VD: 456"
            className={errors.serialUnitId ? "error-input" : ""}
            style={{ ...styles.input, ...(errors.serialUnitId ? styles.inputError : {}) }}
          />
          {errors.serialUnitId && <div className="error" style={styles.error}>{errors.serialUnitId}</div>}
        </label>

        {/* Start Date */}
        <label style={styles.label}>
          <span className="label-text" style={styles.labelText}><Calendar size={16} style={styles.icon} /> Ngày bắt đầu</span>
          <input
            type="date"
            value={form.startDate}
            onChange={(e) => setField("startDate", e.target.value)}
            className={errors.startDate ? "error-input" : ""}
            style={{ ...styles.input, ...(errors.startDate ? styles.inputError : {}) }}
          />
          {errors.startDate && <div className="error" style={styles.error}>{errors.startDate}</div>}
        </label>

        {/* Months */}
        <label style={styles.label}>
          <span className="label-text" style={styles.labelText}><FileText size={16} style={styles.icon} /> Số tháng bảo hành</span>
          <input
            type="number"
            min={1}
            step={1}
            value={form.months}
            onChange={(e) => setField("months", e.target.value)}
            placeholder="VD: 12"
            className={errors.months ? "error-input" : ""}
            style={{ ...styles.input, ...(errors.months ? styles.inputError : {}) }}
          />
          {errors.months && <div className="error" style={styles.error}>{errors.months}</div>}
        </label>

        {/* Notes (optional) */}
        <label style={{ ...styles.label, gridColumn: "1 / -1" }}>
          <span className="label-text" style={styles.labelText}><FileText size={16} style={styles.icon} /> Ghi chú</span>
          <textarea
            rows={3}
            value={form.notes}
            onChange={(e) => setField("notes", e.target.value)}
            placeholder="Ghi chú thêm (không bắt buộc)"
            style={styles.textarea}
          />
        </label>

        <div className="warranty-modal-actions" style={{ gridColumn: "1 / -1", display: "flex", gap: 12, justifyContent: "flex-end" }}>
          <button
            type="button"
            onClick={() => setForm(DEFAULT_FORM)}
            className="warranty-modal-btn warranty-modal-btn-secondary"
            style={styles.secondaryBtn}
            disabled={loading}
          >
            Làm mới
          </button>

          <button 
            type="submit" 
            className="warranty-modal-btn warranty-modal-btn-primary"
            style={styles.primaryBtn} 
            disabled={loading}
          >
            {loading ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
            <span style={{ marginLeft: 8 }}>{loading ? "Đang lưu..." : "Lưu bảo hành"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

// Styles object
const styles = {
  card: {
    background: '#fff',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '24px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
  },
  title: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '16px'
  },
  label: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  labelText: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#374151',
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  icon: {
    color: '#6b7280'
  },
  input: {
    padding: '8px 12px',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    fontSize: '14px',
    transition: 'border-color 0.2s',
    outline: 'none'
  },
  inputError: {
    borderColor: '#ef4444'
  },
  textarea: {
    padding: '8px 12px',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    fontSize: '14px',
    resize: 'vertical',
    outline: 'none',
    transition: 'border-color 0.2s'
  },
  error: {
    color: '#ef4444',
    fontSize: '12px',
    marginTop: '4px'
  },
  primaryBtn: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 16px',
    background: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  secondaryBtn: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 16px',
    background: '#f3f4f6',
    color: '#374151',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  }
};
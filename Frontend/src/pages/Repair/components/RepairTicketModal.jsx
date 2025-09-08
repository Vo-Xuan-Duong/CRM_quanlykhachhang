import React from "react";
import { X, Save, Loader2, Building, User, Mail, Phone, Smartphone, Lock } from "lucide-react";
import { STATUS_OPTIONS, REPAIR_PRIORITY } from "../constants";

export default function RepairTicketModal({
  open,
  mode, // create | edit | view
  form,
  saving,
  custKeyword,
  custResults,
  custLoading,
  techs,
  totalCost,
  onClose,
  onSubmit,
  onFormChange,
  onCustKeywordChange
}) {
  if (!open) return null;

  const isReadOnly = mode === "view";

  return (
    <div 
      className="rt-modal" 
      onMouseDown={(e) => { 
        if (e.target.classList.contains("rt-modal")) onClose(); 
      }}
    >
      <form className="rt-dialog" onSubmit={onSubmit}>
        <div className="dlg-head">
          <h3>
            {mode === "create" ? "Tạo phiếu sửa chữa" : 
             mode === "edit" ? "Cập nhật phiếu" : "Chi tiết phiếu"}
          </h3>
          <button type="button" className="btn icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="dlg-body">
          {/* Customer Section */}
          <section>
            <h4>Khách hàng</h4>
            
            <div className="field-row">
              <label>Tìm KH</label>
              <input
                disabled={isReadOnly}
                value={custKeyword}
                onChange={(e) => onCustKeywordChange(e.target.value)}
                placeholder="Nhập tên hoặc SĐT để tìm"
              />
            </div>
            
            {custLoading && (
              <div className="muted">Đang tìm...</div>
            )}
            
            {custResults?.fullName && (
              <div className="cust-results">
                {/* Customer search results would go here */}
              </div>
            )}

            <div className="grid-2">
              <div className="field">
                <label>Tên KH</label>
                <input
                  disabled={isReadOnly}
                  value={form.customer?.fullName || custResults?.fullName || ""}
                  onChange={(e) => onFormChange({ 
                    ...form, 
                    customer: { ...form.customer, fullName: e.target.value } 
                  })}
                  placeholder="Nhập họ và tên khách hàng"
                />
              </div>
              <div className="field">
                <label>SĐT</label>
                <input
                  disabled={isReadOnly}
                  value={form.customer?.phone || custResults?.phone || ""}
                  onChange={(e) => onFormChange({ 
                    ...form, 
                    customer: { ...form.customer, phone: e.target.value } 
                  })}
                  placeholder="Nhập số điện thoại"
                />
              </div>
            </div>
            
            {mode === "edit" && (
              <div className="grid-2">
                <div className="field">
                  <label>Email</label>
                  <input
                    type="email"
                    disabled={isReadOnly}
                    value={form.customer?.email || ""}
                    onChange={(e) => onFormChange({ 
                      ...form, 
                      customer: { ...form.customer, email: e.target.value } 
                    })}
                    placeholder="Nhập email (tùy chọn)"
                  />
                </div>
                <div className="field">
                  <label>Địa chỉ</label>
                  <input
                    disabled={isReadOnly}
                    value={form.customer?.address || ""}
                    onChange={(e) => onFormChange({ 
                      ...form, 
                      customer: { ...form.customer, address: e.target.value } 
                    })}
                    placeholder="Nhập địa chỉ (tùy chọn)"
                  />
                </div>
              </div>
            )}
          </section>

          {/* Device Section */}
          <section>
            <h4>Thiết bị</h4>
            <div className="grid-3">
              <div className="field">
                <label>Tên thiết bị</label>
                <input 
                  disabled={isReadOnly} 
                  value={form.device.nameDevice} 
                  onChange={(e) => onFormChange({ 
                    ...form, 
                    device: { ...form.device, nameDevice: e.target.value } 
                  })}
                  placeholder="VD: iPhone 12 Pro Max" 
                />
              </div>
              <div className="field">
                <label>Thương hiệu</label>
                <input 
                  disabled={isReadOnly} 
                  value={form.device.brand || ""} 
                  onChange={(e) => onFormChange({ 
                    ...form, 
                    device: { ...form.device, brand: e.target.value } 
                  })}
                  placeholder="VD: Apple, Samsung" 
                />
              </div>
              <div className="field">
                <label>Model</label>
                <input 
                  disabled={isReadOnly} 
                  value={form.device.model || ""} 
                  onChange={(e) => onFormChange({ 
                    ...form, 
                    device: { ...form.device, model: e.target.value } 
                  })}
                  placeholder="VD: A2342" 
                />
              </div>
            </div>
            
            <div className="field">
              <label>IMEI</label>
              <input 
                disabled={isReadOnly} 
                value={form.device.imei} 
                onChange={(e) => onFormChange({ 
                  ...form, 
                  device: { ...form.device, imei: e.target.value } 
                })}
                placeholder="Nhập số IMEI của thiết bị"
              />
            </div>
            
            <div className="field">
              <label>Lỗi ban đầu</label>
              <textarea 
                disabled={isReadOnly} 
                rows={3} 
                value={form.initialIssue} 
                onChange={(e) => onFormChange({ ...form, initialIssue: e.target.value })}
                placeholder="Mô tả chi tiết lỗi của thiết bị..." 
              />
            </div>
          </section>

          {/* Repair Section */}
          <section>
            <h4>Sửa chữa</h4>
            <div className="grid-3">
              <div className="field">
                <label>Trạng thái</label>
                <select 
                  disabled={isReadOnly} 
                  value={form.status} 
                  onChange={(e) => onFormChange({ ...form, status: e.target.value })}
                >
                  {STATUS_OPTIONS.map(s => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Mức độ ưu tiên</label>
                <select 
                  disabled={isReadOnly} 
                  value={form.priority} 
                  onChange={(e) => onFormChange({ ...form, priority: e.target.value })}
                >
                  {REPAIR_PRIORITY.map(s => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Kỹ thuật viên</label>
                <select 
                  disabled={isReadOnly} 
                  value={form.technicianId} 
                  onChange={(e) => onFormChange({ ...form, technicianId: e.target.value })}
                >
                  <option value="">-- Chọn KTV --</option>
                  {techs.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="grid-3">
              <div className="field">
                <label>Ngày nhận</label>
                <input 
                  type="datetime-local" 
                  disabled={isReadOnly} 
                  value={form.createdAt} 
                  onChange={(e) => onFormChange({ ...form, createdAt: e.target.value })} 
                />
              </div>
              <div className="field">
                <label>Hẹn trả</label>
                <input 
                  type="datetime-local" 
                  disabled={isReadOnly} 
                  value={form.dueDate} 
                  onChange={(e) => onFormChange({ ...form, dueDate: e.target.value })} 
                />
              </div>
              {mode === "edit" && (
                <div className="field">
                  <label>Ngày hoàn thành</label>
                  <input 
                    type="datetime-local" 
                    disabled={isReadOnly} 
                    value={form.completedDate || ""} 
                    onChange={(e) => onFormChange({ ...form, completedDate: e.target.value })} 
                  />
                </div>
              )}
            </div>

            <div className="grid-3">
              <div className="field">
                <label>Chi phí linh kiện (đ)</label>
                <input 
                  disabled={isReadOnly} 
                  type="number" 
                  min={0} 
                  value={form.partsCost} 
                  onChange={(e) => onFormChange({ ...form, partsCost: e.target.value })} 
                />
              </div>
              <div className="field">
                <label>Chi phí nhân công (đ)</label>
                <input 
                  disabled={isReadOnly} 
                  type="number" 
                  min={0} 
                  value={form.laborCost} 
                  onChange={(e) => onFormChange({ ...form, laborCost: e.target.value })} 
                />
              </div>
              <div className="field">
                <label>Tổng chi phí (đ)</label>
                <input 
                  disabled
                  type="number" 
                  value={totalCost}
                  style={{ background: "#f3f4f6", color: "#6b7280" }}
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">
                  <Building size={18} style={{ marginRight: 6 }} />
                  Bảo hành
                </label>
                <select
                  name="underWarranty"
                  disabled={isReadOnly}
                  value={String(form.underWarranty)}
                  onChange={(e) => onFormChange({ ...form, underWarranty: e.target.value === "true" })}
                  className="form-input"
                >
                  <option value="">Chọn trạng thái bảo hành</option>
                  <option value="true">CÓ</option>
                  <option value="false">KHÔNG</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label>Ghi chú</label>
              <textarea 
                disabled={isReadOnly} 
                rows={3} 
                value={form.notes} 
                onChange={(e) => onFormChange({ ...form, notes: e.target.value })}
                placeholder="Ghi chú thêm về quá trình sửa chữa..." 
              />
            </div>
          </section>
        </div>

        <div className="dlg-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Hủy
          </button>
          {!isReadOnly && (
            <button className="btn btn-primary" disabled={saving}>
              {saving ? <Loader2 className="spin" size={16} /> : <Save size={16} />} 
              <span>Lưu</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

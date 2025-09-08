import React from "react";
import { Eye, Pencil, Trash2, CheckCircle2 } from "lucide-react";
import { STATUS_OPTIONS } from "../constants";
import { currency, statusClass } from "../utils";

export default function RepairTicketsGrid({
  items,
  onView,
  onEdit,
  onDelete,
  onMarkDone
}) {
  return (
    <div className="rt-grid">
      {items.map(item => (
        <article key={item.id} className="card">
          <header>
            <span className={`badge ${statusClass(item.status)}`}>
              {STATUS_OPTIONS.find(s => s.value === item.status)?.label || item.status}
            </span>
            <strong>#{item.code || item.id}</strong>
          </header>
          
          <div className="meta">
            <div>
              <b>KH:</b> {item.customerName || item.customer?.fullName || item.customer?.name}{" "}
              <span className="muted">({item.customerPhone || item.customer?.phone})</span>
            </div>
            <div>
              <b>Thiết bị:</b> {item.nameDevice || item.deviceName}
            </div>
            <div>
              <b>IMEI:</b> {item.IMEI || item.imei}
            </div>
            <div className="issue">
              <b>Lỗi:</b> {item.issueDescription || item.description}
            </div>
          </div>
          
          <footer>
            <div className="price">{currency(item.actualCost || item.totalCost)} đ</div>
            <div className="actions">
              <button 
                className="btn icon" 
                title="Xem" 
                onClick={() => onView(item.id)}
              >
                <Eye size={16} />
              </button>
              <button 
                className="btn icon" 
                title="Sửa" 
                onClick={() => onEdit(item.id)}
              >
                <Pencil size={16} />
              </button>
              <button 
                className="btn icon danger" 
                title="Xóa" 
                onClick={() => onDelete(item.id)}
              >
                <Trash2 size={16} />
              </button>
              {item.status !== "DONE" && (
                <button 
                  className="btn icon success" 
                  title="Đánh dấu hoàn thành" 
                  onClick={() => onMarkDone(item.id)}
                >
                  <CheckCircle2 size={16} />
                </button>
              )}
            </div>
          </footer>
        </article>
      ))}
    </div>
  );
}

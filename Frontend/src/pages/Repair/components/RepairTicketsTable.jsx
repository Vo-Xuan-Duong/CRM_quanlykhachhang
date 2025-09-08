import React from "react";
import { Eye, Pencil, Trash2, CheckCircle2 } from "lucide-react";
import { STATUS_OPTIONS } from "../constants";
import { currency, statusClass } from "../utils";

export default function RepairTicketsTable({
  items,
  onView,
  onEdit,
  onDelete,
  onMarkDone
}) {
  return (
    <div className="rt-tablewrap">
      <table className="rt-table">
        <thead>
          <tr>
            <th>Mã phiếu</th>
            <th>Khách hàng</th>
            <th>Thiết bị</th>
            <th>IMEI</th>
            <th>Lỗi ban đầu</th>
            <th>KTV</th>
            <th>Ngày nhận</th>
            <th>Hẹn trả</th>
            <th>Trạng thái</th>
            <th>Tổng</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id}>
              <td>#{item.code || item.id}</td>
              <td>
                <div className="cell-2">
                  <div className="cell-strong">
                    {item.customerName || item.customer?.fullName || item.customer?.name}
                  </div>
                  <div className="muted">
                    {item.customerPhone || item.customer?.phone}
                  </div>
                </div>
              </td>
              <td>{item.nameDevice || item.deviceName}</td>
              <td className="mono">{item.IMEI || item.imei}</td>
              <td className="ellipsis" title={item.issueDescription || item.description}>
                {item.issueDescription || item.description}
              </td>
              <td>{item.assignedTechnicianName || item.technician?.name || "-"}</td>
              <td>{item.createdAt?.slice(0, 10) || ""}</td>
              <td>{item.dueDate?.slice(0, 10) || ""}</td>
              <td>
                <span className={`badge ${statusClass(item.status)}`}>
                  {STATUS_OPTIONS.find(s => s.value === item.status)?.label || item.status}
                </span>
              </td>
              <td className="mono">{currency(item.actualCost || item.totalCost)} đ</td>
              <td className="actions">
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
                    title="Hoàn thành" 
                    onClick={() => onMarkDone(item.id)}
                  >
                    <CheckCircle2 size={16} />
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

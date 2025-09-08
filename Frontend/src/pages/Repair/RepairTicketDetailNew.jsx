import React, { useState, useEffect } from "react";
import {
  X,
  User,
  Phone,
  Mail,
  Smartphone,
  FileText,
  Calendar,
  Clock,
  DollarSign,
  AlertCircle,
  Hash,
  MapPin,
  Printer,
  Download
} from "lucide-react";
import "./RepairTicketsEnhanced.css";
import { getRepairTicketById } from "../../api/repairtickets";

const STATUS_CONFIG = {
  PENDING: { label: "Chờ xử lý" },
  IN_PROGRESS: { label: "Đang sửa" },
  WAIT_PARTS: { label: "Chờ linh kiện" },
  DONE: { label: "Hoàn thành" },
  DELIVERED: { label: "Đã trả khách" },
  CANCELLED: { label: "Đã hủy" },
};

function formatCurrency(amount) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount || 0);
}

function formatDate(dateString) {
  if (!dateString) return "Chưa cập nhật";
  return new Date(dateString).toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusBadgeClass(status) {
  switch (status) {
    case "PENDING": return "badge-gray";
    case "IN_PROGRESS": return "badge-amber";
    case "WAIT_PARTS": return "badge-blue";
    case "DONE": return "badge-green";
    case "DELIVERED": return "badge-primary";
    case "CANCELLED": return "badge-red";
    default: return "badge-gray";
  }
}

export default function RepairTicketDetailNew({ ticketId, onClose, onEdit }) {
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (ticketId) {
      fetchTicketDetail();
    }
  }, [ticketId]);

  const fetchTicketDetail = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getRepairTicketById(ticketId);
      setTicket(response);
    } catch (err) {
      setError("Không thể tải thông tin phiếu sửa chữa");
      console.error("Error fetching ticket detail:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExport = () => {
    console.log("Export ticket:", ticketId);
  };

  if (loading) {
    return (
      <div className="rt-modal">
        <div className="rt-dialog">
          <div className="rt-loading">
            <Clock className="spin" size={24} />
            <p>Đang tải thông tin...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rt-modal">
        <div className="rt-dialog">
          <div className="rt-empty">
            <AlertCircle size={48} color="#ef4444" />
            <h3>Có lỗi xảy ra</h3>
            <p>{error}</p>
            <button className="btn btn-primary" onClick={onClose}>
              Đóng
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!ticket) {
    return null;
  }

  const statusConfig = STATUS_CONFIG[ticket.status] || STATUS_CONFIG.PENDING;

  return (
    <div className="rt-modal" onClick={(e) => e.target.classList.contains('rt-modal') && onClose()}>
      <div className="rt-dialog">
        {/* Header */}
        <div className="dlg-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Hash size={24} />
              <span style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
                #{ticket.code || ticket.id}
              </span>
            </div>
            <span className={`badge ${getStatusBadgeClass(ticket.status)}`}>
              {statusConfig.label}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button className="btn btn-ghost" onClick={handlePrint} title="In phiếu">
              <Printer size={16} />
            </button>
            <button className="btn btn-ghost" onClick={handleExport} title="Xuất file">
              <Download size={16} />
            </button>
            <button className="btn icon" onClick={onClose} title="Đóng">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="dlg-body">
          {/* Customer Information */}
          <section>
            <h4>
              <User size={20} />
              Thông tin khách hàng
            </h4>
            <div className="grid-2">
              <div className="field">
                <label>
                  <User size={16} />
                  Họ và tên
                </label>
                <div className="form-input" style={{ background: 'var(--rt-bg-muted)', cursor: 'default' }}>
                  {ticket.customerName || "Chưa cập nhật"}
                </div>
              </div>
              <div className="field">
                <label>
                  <Phone size={16} />
                  Số điện thoại
                </label>
                <div className="form-input" style={{ background: 'var(--rt-bg-muted)', cursor: 'default' }}>
                  {ticket.customerPhone || "Chưa cập nhật"}
                </div>
              </div>
              <div className="field">
                <label>
                  <Mail size={16} />
                  Email
                </label>
                <div className="form-input" style={{ background: 'var(--rt-bg-muted)', cursor: 'default' }}>
                  {ticket.customer?.email || "Chưa cập nhật"}
                </div>
              </div>
              <div className="field">
                <label>
                  <MapPin size={16} />
                  Địa chỉ
                </label>
                <div className="form-input" style={{ background: 'var(--rt-bg-muted)', cursor: 'default' }}>
                  {ticket.customer?.address || "Chưa cập nhật"}
                </div>
              </div>
            </div>
          </section>

          {/* Device Information */}
          <section>
            <h4>
              <Smartphone size={20} />
              Thông tin thiết bị
            </h4>
            <div className="grid-2">
              <div className="field">
                <label>Tên thiết bị</label>
                <div className="form-input" style={{ background: 'var(--rt-bg-muted)', cursor: 'default' }}>
                  {ticket.nameDevice || ticket.deviceName || "Chưa cập nhật"}
                </div>
              </div>
              <div className="field">
                <label>IMEI</label>
                <div className="form-input mono" style={{ background: 'var(--rt-bg-muted)', cursor: 'default' }}>
                  {ticket.IMEI || ticket.imei || "Chưa cập nhật"}
                </div>
              </div>
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label>
                  <FileText size={16} />
                  Mô tả lỗi
                </label>
                <div 
                  className="form-input" 
                  style={{ 
                    background: 'var(--rt-bg-muted)', 
                    cursor: 'default',
                    minHeight: '80px',
                    whiteSpace: 'pre-wrap'
                  }}
                >
                  {ticket.issueDescription || ticket.description || "Chưa cập nhật"}
                </div>
              </div>
            </div>
          </section>

          {/* Repair Information */}
          <section>
            <h4>
              <FileText size={20} />
              Thông tin sửa chữa
            </h4>
            <div className="grid-2">
              <div className="field">
                <label>
                  <Calendar size={16} />
                  Ngày nhận
                </label>
                <div className="form-input" style={{ background: 'var(--rt-bg-muted)', cursor: 'default' }}>
                  {formatDate(ticket.createdAt)}
                </div>
              </div>
              <div className="field">
                <label>
                  <Calendar size={16} />
                  Hẹn trả
                </label>
                <div className="form-input" style={{ background: 'var(--rt-bg-muted)', cursor: 'default' }}>
                  {formatDate(ticket.dueDate)}
                </div>
              </div>
              <div className="field">
                <label>Kỹ thuật viên</label>
                <div className="form-input" style={{ background: 'var(--rt-bg-muted)', cursor: 'default' }}>
                  {ticket.assignedTechnicianName || ticket.technician?.name || "Chưa phân công"}
                </div>
              </div>
              <div className="field">
                <label>Độ ưu tiên</label>
                <div className="form-input" style={{ background: 'var(--rt-bg-muted)', cursor: 'default' }}>
                  {ticket.priority || "Bình thường"}
                </div>
              </div>
              {ticket.repairNote && (
                <div className="field" style={{ gridColumn: '1 / -1' }}>
                  <label>Ghi chú sửa chữa</label>
                  <div 
                    className="form-input" 
                    style={{ 
                      background: 'var(--rt-bg-muted)', 
                      cursor: 'default',
                      minHeight: '60px',
                      whiteSpace: 'pre-wrap'
                    }}
                  >
                    {ticket.repairNote}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Cost Information */}
          <section>
            <h4>
              <DollarSign size={20} />
              Thông tin chi phí
            </h4>
            <div className="grid-2">
              <div className="field">
                <label>Chi phí dự kiến</label>
                <div className="form-input" style={{ background: 'var(--rt-bg-muted)', cursor: 'default' }}>
                  {formatCurrency(ticket.estimatedCost)}
                </div>
              </div>
              <div className="field">
                <label>Chi phí thực tế</label>
                <div className="form-input" style={{ background: 'var(--rt-bg-muted)', cursor: 'default' }}>
                  {formatCurrency(ticket.actualCost || ticket.totalCost)}
                </div>
              </div>
            </div>
          </section>

          {/* History */}
          {ticket.history && ticket.history.length > 0 && (
            <section>
              <h4>
                <Clock size={20} />
                Lịch sử xử lý
              </h4>
              <div style={{ background: 'var(--rt-bg-muted)', borderRadius: 'var(--rt-radius)', padding: 'var(--rt-space-md)' }}>
                {ticket.history.map((item, index) => (
                  <div 
                    key={index}
                    style={{ 
                      padding: 'var(--rt-space-sm) 0',
                      borderBottom: index < ticket.history.length - 1 ? '1px solid var(--rt-border-light)' : 'none'
                    }}
                  >
                    <div style={{ fontWeight: '600', color: 'var(--rt-text-primary)' }}>
                      {item.action}
                    </div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--rt-text-muted)' }}>
                      {formatDate(item.timestamp)} - {item.user}
                    </div>
                    {item.note && (
                      <div style={{ fontSize: '0.875rem', color: 'var(--rt-text-secondary)', marginTop: 'var(--rt-space-xs)' }}>
                        {item.note}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Footer */}
        <div className="dlg-foot">
          <button className="btn btn-ghost" onClick={onClose}>
            Đóng
          </button>
          {onEdit && (
            <button className="btn btn-primary" onClick={() => onEdit(ticket.id)}>
              Chỉnh sửa
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

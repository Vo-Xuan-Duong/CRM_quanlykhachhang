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
  CheckCircle2,
  Settings,
  MapPin,
  Hash,
  Shield,
  Star,
  MessageSquare,
  Printer,
  Download,
  Edit3
} from "lucide-react";
import "./RepairTicketsEnhanced.css";
import { getRepairTicketById } from "../../api/repairtickets";

const STATUS_CONFIG = {
  PENDING: { label: "Chờ xử lý", color: "#6b7280", bgColor: "#f3f4f6" },
  IN_PROGRESS: { label: "Đang sửa", color: "#f59e0b", bgColor: "#fef3c7" },
  WAIT_PARTS: { label: "Chờ linh kiện", color: "#3b82f6", bgColor: "#dbeafe" },
  DONE: { label: "Hoàn thành", color: "#10b981", bgColor: "#d1fae5" },
  DELIVERED: { label: "Đã trả khách", color: "#8b5cf6", bgColor: "#ede9fe" },
  CANCELLED: { label: "Đã hủy", color: "#ef4444", bgColor: "#fee2e2" },
};

const PRIORITY_CONFIG = {
  LOW: { label: "Thấp", color: "#10b981", icon: "●" },
  NORMAL: { label: "Trung bình", color: "#f59e0b", icon: "●●" },
  HIGH: { label: "Cao", color: "#ef4444", icon: "●●●" },
  URGENT: { label: "Khẩn cấp", color: "#dc2626", icon: "🔥" },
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

function formatDateShort(dateString) {
  if (!dateString) return "Chưa cập nhật";
  return new Date(dateString).toLocaleDateString("vi-VN");
}

export default function RepairTicketDetail({ ticketId, onClose, onEdit }) {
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
    // Logic xuất PDF hoặc Excel
    console.log("Export ticket:", ticketId);
  };

  if (loading) {
    return (
      <div className="rt-modal">
        <div className="rt-dialog">
          <div className="rt-loading">
            <div className="loading-spinner"></div>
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
  const priorityConfig = PRIORITY_CONFIG[ticket.priority] || PRIORITY_CONFIG.LOW;

  return (
    <div className="rt-modal" onClick={(e) => e.target.classList.contains('rt-modal') && onClose()}>
      <div className="rt-dialog">
        {/* Header */}
        <div className="dlg-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Hash size={24} />
              <span style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>#{ticket.code || ticket.id}</span>
            </div>
            <span 
              className={`badge ${getStatusBadgeClass(ticket.status)}`}
            >
              {statusConfig.label}
            </span>
            <span 
              style={{ 
                color: priorityConfig.color,
                fontSize: '0.875rem',
                fontWeight: '600'
              }}
            >
              {priorityConfig.icon} {priorityConfig.label}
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
                <div className="form-input" style={{ background: 'var(--rt-bg-muted)' }}>
                  {ticket.customerName || "Chưa cập nhật"}
                </div>
              </div>
              <div className="field">
                <label>
                  <Phone size={16} />
                  Số điện thoại
                </label>
                <div className="form-input" style={{ background: 'var(--rt-bg-muted)' }}>
                  {ticket.customerPhone || "Chưa cập nhật"}
                </div>
              </div>
              <div className="field">
                <label>
                  <Mail size={16} />
                  Email
                </label>
                <div className="form-input" style={{ background: 'var(--rt-bg-muted)' }}>
                  {ticket.customer?.email || "Chưa cập nhật"}
                </div>
              </div>
              <div className="field">
                <label>
                  <MapPin size={16} />
                  Địa chỉ
                </label>
                <div className="form-input" style={{ background: 'var(--rt-bg-muted)' }}>
                  {ticket.customer?.address || "Chưa cập nhật"}
                </div>
              </div>
            </div>
          </section>
                  <div className="info-value">{ticket.customerEmail || "Chưa cập nhật"}</div>
                </div>
                <div className="info-item">
                  <div className="info-label">
                    <MapPin size={16} />
                    Địa chỉ
                  </div>
                  <div className="info-value">{ticket.customerAddress || "Chưa cập nhật"}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Device Information */}
          <div className="detail-section">
            <div className="section-header">
              <Smartphone size={20} />
              <h3>Thông tin thiết bị</h3>
            </div>
            <div className="section-content">
              <div className="info-grid">
                <div className="info-item">
                  <div className="info-label">
                    <Smartphone size={16} />
                    Tên thiết bị
                  </div>
                  <div className="info-value">{ticket.nameDevice || "Chưa cập nhật"}</div>
                </div>
                <div className="info-item">
                  <div className="info-label">
                    <Hash size={16} />
                    IMEI
                  </div>
                  <div className="info-value font-mono">{ticket.IMEI || "Chưa cập nhật"}</div>
                </div>
                <div className="info-item">
                  <div className="info-label">
                    <Shield size={16} />
                    Bảo hành
                  </div>
                  <div className="info-value">
                    <span className={`warranty-badge ${ticket.underWarranty ? 'active' : 'inactive'}`}>
                      {ticket.underWarranty ? "Còn bảo hành" : "Hết bảo hành"}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="info-item full-width">
                <div className="info-label">
                  <FileText size={16} />
                  Mô tả lỗi
                </div>
                <div className="info-value issue-description">
                  {ticket.issueDescription || "Chưa có mô tả"}
                </div>
              </div>
            </div>
          </div>

          {/* Repair Information */}
          <div className="detail-section">
            <div className="section-header">
              <Settings size={20} />
              <h3>Thông tin sửa chữa</h3>
            </div>
            <div className="section-content">
              <div className="info-grid">
                <div className="info-item">
                  <div className="info-label">
                    <User size={16} />
                    Kỹ thuật viên
                  </div>
                  <div className="info-value">{ticket.assignedTechnicianName || "Chưa phân công"}</div>
                </div>
                <div className="info-item">
                  <div className="info-label">
                    <Calendar size={16} />
                    Ngày tiếp nhận
                  </div>
                  <div className="info-value">{formatDate(ticket.createdAt)}</div>
                </div>
                <div className="info-item">
                  <div className="info-label">
                    <Clock size={16} />
                    Ngày hẹn trả
                  </div>
                  <div className="info-value">{formatDate(ticket.dueDate)}</div>
                </div>
                <div className="info-item">
                  <div className="info-label">
                    <CheckCircle2 size={16} />
                    Ngày hoàn thành
                  </div>
                  <div className="info-value">{formatDate(ticket.completedDate)}</div>
                </div>
              </div>

              {ticket.notes && (
                <div className="info-item full-width">
                  <div className="info-label">
                    <MessageSquare size={16} />
                    Ghi chú
                  </div>
                  <div className="info-value notes">
                    {ticket.notes}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Cost Information */}
          <div className="detail-section">
            <div className="section-header">
              <DollarSign size={20} />
              <h3>Thông tin chi phí</h3>
            </div>
            <div className="section-content">
              <div className="cost-breakdown">
                <div className="cost-item">
                  <span className="cost-label">Chi phí linh kiện:</span>
                  <span className="cost-value">{formatCurrency(ticket.partsCost)}</span>
                </div>
                <div className="cost-item">
                  <span className="cost-label">Chi phí nhân công:</span>
                  <span className="cost-value">{formatCurrency(ticket.laborCost)}</span>
                </div>
                <div className="cost-item total">
                  <span className="cost-label">Tổng chi phí:</span>
                  <span className="cost-value">{formatCurrency(ticket.actualCost)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="detail-section">
            <div className="section-header">
              <Clock size={20} />
              <h3>Lịch sử xử lý</h3>
            </div>
            <div className="section-content">
              <div className="timeline">
                <div className="timeline-item">
                  <div className="timeline-dot"></div>
                  <div className="timeline-content">
                    <div className="timeline-title">Tiếp nhận phiếu</div>
                    <div className="timeline-date">{formatDate(ticket.createdAt)}</div>
                  </div>
                </div>
                
                {ticket.assignedDate && (
                  <div className="timeline-item">
                    <div className="timeline-dot"></div>
                    <div className="timeline-content">
                      <div className="timeline-title">Phân công kỹ thuật viên</div>
                      <div className="timeline-date">{formatDate(ticket.assignedDate)}</div>
                    </div>
                  </div>
                )}
                
                {ticket.status === 'IN_PROGRESS' && (
                  <div className="timeline-item active">
                    <div className="timeline-dot active"></div>
                    <div className="timeline-content">
                      <div className="timeline-title">Đang thực hiện sửa chữa</div>
                      <div className="timeline-date">Hiện tại</div>
                    </div>
                  </div>
                )}
                
                {ticket.completedDate && (
                  <div className="timeline-item">
                    <div className="timeline-dot"></div>
                    <div className="timeline-content">
                      <div className="timeline-title">Hoàn thành sửa chữa</div>
                      <div className="timeline-date">{formatDate(ticket.completedDate)}</div>
                    </div>
                  </div>
                )}
                
                {ticket.deliveredDate && (
                  <div className="timeline-item">
                    <div className="timeline-dot"></div>
                    <div className="timeline-content">
                      <div className="timeline-title">Trả máy cho khách</div>
                      <div className="timeline-date">{formatDate(ticket.deliveredDate)}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Repair Tickets Constants

export const DEFAULT_FORM = {
  id: null,
  code: "",
  status: "PENDING",
  notes: "",
  technicianId: "",
  createdAt: "",
  dueDate: "",
  partsCost: 0,
  laborCost: 0,
  initialIssue: "",
  customer: { id: "", fullName: "", phone: "" },
  device: { nameDevice: "", brand: "", model: "", imei: "" },
  underWarranty: false,
  priority: "LOW",
};

export const STATUS_OPTIONS = [
  { value: "PENDING", label: "Chờ xử lý" },
  { value: "IN_PROGRESS", label: "Đang sửa" },
  { value: "WAIT_PARTS", label: "Chờ linh kiện" },
  { value: "DONE", label: "Hoàn thành" },
  { value: "DELIVERED", label: "Đã trả khách" },
  { value: "CANCELLED", label: "Đã hủy" },
];

export const REPAIR_PRIORITY = [
  { value: "LOW", label: "Thấp" },
  { value: "NORMAL", label: "Trung bình" },
  { value: "HIGH", label: "Cao" },
  { value: "URGENT", label: "Khẩn cấp" },
];

export const STATUS_CONFIG = {
  PENDING: { label: "Chờ xử lý", color: "#6b7280", bgColor: "#f3f4f6" },
  IN_PROGRESS: { label: "Đang sửa", color: "#f59e0b", bgColor: "#fef3c7" },
  WAIT_PARTS: { label: "Chờ linh kiện", color: "#3b82f6", bgColor: "#dbeafe" },
  DONE: { label: "Hoàn thành", color: "#10b981", bgColor: "#d1fae5" },
  DELIVERED: { label: "Đã trả khách", color: "#8b5cf6", bgColor: "#ede9fe" },
  CANCELLED: { label: "Đã hủy", color: "#ef4444", bgColor: "#fee2e2" },
};

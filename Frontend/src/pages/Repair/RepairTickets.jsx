
import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
  Save,
  Loader2,
  LayoutGrid,
  Columns3,
  ChevronDown,
  CheckCircle2,
  RefreshCcw,
  Building
} from "lucide-react";
import "../../components/common/CommonStyles.css";
import "./RepairTickets.css";
import { getAllRepairTickets } from "../../api/repairtickets";
import { postRepairTicket } from "../../api/repairtickets";
import { getRepairTicketById, putRepairTicket, deleteRepairTicket, updateRepairTicketStatus } from "../../api/repairtickets";
import { postCustomer } from "../../api/customers";
import { searchCustomers } from "../../api/customers";
import RepairTicketDetailNew from "./RepairTicketDetailNew";

const DEFAULT_FORM = {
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
  customer: { id: "", name: "", phone: "" },
  device: { nameDevice: "", brand: "", model: "", imei: "" },
  underWarranty: false,
  priority: "LOW",
};


const STATUS_OPTIONS = [
  { value: "PENDING", label: "Chờ xử lý" },
  { value: "IN_PROGRESS", label: "Đang sửa" },
  { value: "WAIT_PARTS", label: "Chờ linh kiện" },
  { value: "DONE", label: "Hoàn thành" },
  { value: "DELIVERED", label: "Đã trả khách" },
  { value: "CANCELLED", label: "Đã hủy" },
];
const RepairPriority = [
  { value: "LOW", label: "Thấp" },
  { value: "NORMAL", label: "Trung bình" },
  { value: "HIGH", label: "Cao" },
  { value: "URGENT", label: "Khẩn cấp" },
]
async function fetchTickets({ page = 0, size = 10 }) {
  const { data } = await apiClient.get(TICKETS_PATH, { params: { page, size } });
  return data; // backend trả về dạng pagination
}



function statusClass(s) {
  switch (s) {
    case "PENDING": return "badge badge-gray";
    case "IN_PROGRESS": return "badge badge-amber";
    case "WAIT_PARTS": return "badge badge-blue";
    case "DONE": return "badge badge-green";
    case "DELIVERED": return "badge badge-primary";
    case "CANCELLED": return "badge badge-red";
    default: return "badge";
  }
}



function currency(n) {
  const val = Number(n || 0);
  return val.toLocaleString("vi-VN");
}

// Map dữ liệu từ API response về form structure
function mapTicketToForm(apiData) {
  console.log("Mapping API data to form:", apiData);
  
  return {
    id: apiData.id,
    code: apiData.code || "",
    status: apiData.status || "PENDING",
    notes: apiData.notes || "",
    technicianId: apiData.assignedTechnicianId || apiData.technicianId || "",
    createdAt: apiData.createdAt ? formatDateForInput(apiData.createdAt) : "",
    dueDate: apiData.dueDate ? formatDateForInput(apiData.dueDate) : "",
    completedDate: apiData.completedDate ? formatDateForInput(apiData.completedDate) : "",
    partsCost: apiData.partsCost || 0,
    laborCost: apiData.laborCost || 0,
    actualCost: apiData.actualCost || apiData.totalCost || 0,
    initialIssue: apiData.issueDescription || apiData.description || "",
    customer: {
      id: apiData.customerId || apiData.customer?.id || "",
      fullName: apiData.customerName || apiData.customer?.fullName || apiData.customer?.name || "",
      phone: apiData.customerPhone || apiData.customer?.phone || "",
      email: apiData.customerEmail || apiData.customer?.email || "",
      address: apiData.customerAddress || apiData.customer?.address || ""
    },
    device: {
      nameDevice: apiData.nameDevice || apiData.deviceName || apiData.device?.nameDevice || "",
      brand: apiData.deviceBrand || apiData.device?.brand || "",
      model: apiData.deviceModel || apiData.device?.model || "",
      imei: apiData.IMEI || apiData.imei || apiData.device?.imei || ""
    },
    underWarranty: Boolean(apiData.underWarranty),
    priority: apiData.priority || "LOW",
  };
}

// Format date for datetime-local input
function formatDateForInput(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "";
  
  // Format as YYYY-MM-DDTHH:MM for datetime-local input
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

// Map dữ liệu từ form về API payload cho update
function mapFormToUpdatePayload(formData) {
  const payload = {
    // Basic info
    status: formData.status,
    notes: formData.notes || null,
    priority: formData.priority,
    
    // Technician assignment
    assignedTechnicianId: formData.technicianId || null,
    
    // Dates - convert back to ISO string
    dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
    completedDate: formData.completedDate ? new Date(formData.completedDate).toISOString() : null,
    
    // Costs
    partsCost: Number(formData.partsCost) || 0,
    laborCost: Number(formData.laborCost) || 0,
    actualCost: Number(formData.actualCost) || (Number(formData.partsCost) || 0) + (Number(formData.laborCost) || 0),
    
    // Device and issue info
    issueDescription: formData.initialIssue,
    nameDevice: formData.device.nameDevice,
    IMEI: formData.device.imei,
    underWarranty: Boolean(formData.underWarranty),
    
    // Customer info (optional - might not be updatable via ticket endpoint)
    customerName: formData.customer.fullName,
    customerPhone: formData.customer.phone,
    customerEmail: formData.customer.email || null,
    customerAddress: formData.customer.address || null,
  };
  
  console.log("Mapped form to update payload:", payload);
  return payload;
}

// Map form data to create payload (simplified structure for creation)
function mapFormToCreatePayload(formData) {
  const payload = {
    customerId: formData.customer.id, // Must have customer ID for creation
    nameDevice: formData.device.nameDevice,
    issueDescription: formData.initialIssue,
    underWarranty: Boolean(formData.underWarranty),
    priority: formData.priority || "LOW",
    actualCost: (Number(formData.partsCost) || 0) + (Number(formData.laborCost) || 0),
    IMEI: formData.device.imei,
    
    // Optional fields for creation
    notes: formData.notes || null,
    dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
    assignedTechnicianId: formData.technicianId || null,
  };
  
  console.log("Mapped form to create payload:", payload);
  return payload;
}

/** ======================= COMPONENT ======================= */
export default function RepairTickets() {
  // table / list state
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [grid, setGrid] = useState(false);

  // filters
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  // modal form
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState("create"); // create | edit | view
  const [form, setForm] = useState({ ...DEFAULT_FORM });
  const [saving, setSaving] = useState(false);
  const [techs, setTechs] = useState([]);

  // detail modal
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState(null);

  // customer search
  const [custKeyword, setCustKeyword] = useState("");
  const [custResults, setCustResults] = useState({});
  const [custLoading, setCustLoading] = useState(false);

  const totalCost = useMemo(() => {
    const parts = Number(form.partsCost) || 0;
    const labor = Number(form.laborCost) || 0;
    const total = parts + labor;
    
    // Auto update actualCost in form
    if (form.actualCost !== total) {
      setForm(prev => ({ ...prev, actualCost: total }));
    }
    
    return total;
  }, [form.partsCost, form.laborCost]);

  // debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q.trim()), 400);
    return () => clearTimeout(t);
  }, [q]);
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getAllRepairTickets(page, size);
      console.log("API Response:", res);
      
      // Handle different response structures
      if (res.content) {
        // Paginated response
        setItems(res.content || []);
        setTotal(res.totalElements || res.total || 0);
        setPage(res.number ?? res.page ?? 0);
        setSize(res.size ?? size);
      } else if (Array.isArray(res)) {
        // Direct array response
        setItems(res);
        setTotal(res.length);
        setPage(0);
      } else if (res.data) {
        // Response wrapped in data
        if (res.data.content) {
          setItems(res.data.content || []);
          setTotal(res.data.totalElements || res.data.total || 0);
          setPage(res.data.number ?? res.data.page ?? 0);
          setSize(res.data.size ?? size);
        } else if (Array.isArray(res.data)) {
          setItems(res.data);
          setTotal(res.data.length);
          setPage(0);
        }
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setItems([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }
  const getServerError = (err) => {
    const res = err?.response;
    if (!res) return err?.message || "Unknown error";
    const data = res.data;

    // BE trả string thô
    if (typeof data === "string") return data;

    // Kiểu Spring Validation: {errors:[{field, defaultMessage}]}
    if (Array.isArray(data?.errors) && data.errors.length) {
      return data.errors
        .map((e) =>
          e?.field
            ? `${e.field}: ${e.defaultMessage || e.message || "Invalid"}`
            : e?.defaultMessage || e?.message || "Invalid"
        )
        .join("; ");
    }

    // Một số API khác: {violations:[{fieldName, message}]}
    if (Array.isArray(data?.violations) && data.violations.length) {
      return data.violations
        .map((v) => (v?.fieldName ? `${v.fieldName}: ${v.message}` : v?.message))
        .join("; ");
    }

    // ProblemDetail của Spring 6
    if (data?.detail) return data.detail;

    // Thông dụng
    if (data?.message) return data.message;
    if (data?.error) return data.error;

    try {
      return JSON.stringify(data);
    } catch {
      return String(data);
    }
  };
  const createTicket = async (form) => {
    setLoading(true);
    try {
      // 1) Bảo đảm có customerId (nếu chưa có thì tạo KH mới)
      let customerId = form.customer?.id;
      if (!customerId) {
        const newCustPayload = {

          fullName: (form.customer?.fullName || "").trim(),
          phone: (form.customer?.phone || "").replace(/\D/g, "")
        };
        const newCustomer = await postCustomer(newCustPayload);
        console.log("Created new customer:", newCustomer);
        customerId = newCustomer.data.id;

      }

      // 2) Build payload ĐÚNG schema “lite”
      const actualCost = (Number(form.partsCost) || 0) + (Number(form.laborCost) || 0);

      const payload = {
        customerId: customerId,
        nameDevice: (form.device?.nameDevice || "").trim(),
        issueDescription: (form.initialIssue || "").trim(),
        underWarranty: Boolean(form.underWarranty || false),
        priority: form.priority || "LOW",
        actualCost: actualCost,
        IMEI: (form.device?.imei || "").trim(),
      };

      // (optional) validate trước khi gửi để tránh 400
      if (!payload.customerId) throw new Error("customerId is required");
      if (!payload.nameDevice) throw new Error("nameDevice is required");
      if (!payload.issueDescription || payload.issueDescription.length < 3) throw new Error("issueDescription is too short");
      if (!payload.IMEI) throw new Error("imei is required");
      console.log("Create ticket payload (lite):", payload);
      await postRepairTicket(payload);

      await fetchData();
    } catch (error) {
      console.error("Failed to create ticket:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateTicket = async (id, formData) => {
    try {
      // Map form data về API payload
      const payload = mapFormToUpdatePayload(formData);
      console.log("Update ticket payload:", payload);
      await putRepairTicket(id, payload);
      await fetchData();
    } catch (error) {
      console.error("Failed to update ticket:", error);
      throw error;
    }
  };

  // Function để lấy chi tiết ticket
  const fetchTicketById = async (id) => {
    try {
      const response = await getRepairTicketById(id);
      console.log("Ticket detail API response:", response);
      
      // Handle different response structures
      if (response.data) {
        return response.data;
      } else if (response.id) {
        return response;
      } else {
        throw new Error("Invalid response format");
      }
    } catch (error) {
      console.error("Error fetching ticket:", error);
      throw error;
    }
  };

  // Function để xóa ticket
  const deleteTicket = async (id) => {
    try {
      await deleteRepairTicket(id);
    } catch (error) {
      console.error("Error deleting ticket:", error);
      throw error;
    }
  };

  // Function để cập nhật status
  const updateStatus = async (id, status) => {
    try {
      await updateRepairTicketStatus(id, status);
    } catch (error) {
      console.error("Error updating status:", error);
      throw error;
    }
  };

  // Function load - alias for fetchData
  const load = fetchData;

  useEffect(() => {
    fetchData();
  }, [page, size, debouncedQ, status, from, to]);


  // customer live search
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setCustLoading(true);
        console.log("Searching customers with keyword:", custKeyword);
        if (custKeyword.trim().length < 10) {
          setCustLoading(false);
          setCustResults({});
          return;
        }
        const res = await searchCustomers(custKeyword.trim());

        if (active && res) {
          setCustResults(res);
          setForm((prev) => ({
            ...prev,
            customer: {
              ...prev.customer,
              id: res.id,
              fullName: res.fullName  || prev.customer.fullName,
              phone: res.phone || prev.customer.phone,
            },
          }));
        }
      } catch (error) {
        //  alert("Failed to search customers");

        console.error(error);
      } finally {
        setCustLoading(false);
      }
    })();
    return () => { active = false; };
  }, [custKeyword]);

  function resetForm(data = null) {
    setForm(data ? { ...DEFAULT_FORM, ...data } : { ...DEFAULT_FORM });
  }

  function openCreate() {
    setMode("create");
    resetForm();
    setOpen(true);
  }

  async function openEdit(id, viewOnly = false) {
    setMode(viewOnly ? "view" : "edit");
    setSaving(false);
    try {
      setOpen(true);
      const data = await fetchTicketById(id);
      // Map dữ liệu từ API response về form structure
      const mappedData = mapTicketToForm(data);
      resetForm(mappedData);
    } catch (e) {
      console.error(e);
      alert("Không thể tải dữ liệu phiếu sửa chữa");
    }
  }

  function openDetail(id) {
    setSelectedTicketId(id);
    setDetailOpen(true);
  }

  function closeDetail() {
    setDetailOpen(false);
    setSelectedTicketId(null);
  }

  // Validation function
  const validateForm = () => {
    const errors = [];
    
    // Customer validation
    if (!form.customer?.fullName?.trim()) {
      errors.push("Tên khách hàng không được để trống");
    }
    if (!form.customer?.phone?.trim()) {
      errors.push("Số điện thoại không được để trống");
    }
    
    // Device validation  
    if (!form.device?.nameDevice?.trim()) {
      errors.push("Tên thiết bị không được để trống");
    }
    if (!form.device?.imei?.trim()) {
      errors.push("IMEI không được để trống");
    }
    
    // Issue validation
    if (!form.initialIssue?.trim()) {
      errors.push("Mô tả lỗi không được để trống");
    }
    
    // Cost validation (cho edit mode)
    if (mode === "edit") {
      if (form.partsCost < 0 || form.laborCost < 0) {
        errors.push("Chi phí không được âm");
      }
    }
    
    return errors;
  };

  async function onSave(e) {
    e?.preventDefault?.();
    if (mode === "view") return;
    
    // Validate form
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      alert("Vui lòng kiểm tra lại:\n" + validationErrors.join("\n"));
      return;
    }
    
    setSaving(true);
    try {
      if (mode === "create") {
        await createTicket(form);
      } else if (mode === "edit") {
        // Validate required fields for edit
        if (!form.id) {
          throw new Error("ID phiếu không hợp lệ");
        }
        await updateTicket(form.id, form);
      }
      
      setOpen(false);
      resetForm();
      await fetchData();
      
      // Show success message
      alert(mode === "create" ? "Tạo phiếu thành công!" : "Cập nhật phiếu thành công!");
    } catch (e) {
      console.error("Save failed", e);
      const errorMessage = getServerError(e);
      alert(`${mode === "create" ? "Tạo" : "Cập nhật"} phiếu thất bại: ${errorMessage}`);
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(id) {
    if (!window.confirm("Xóa phiếu này?")) return;
    try {
      await deleteTicket(id);
      await load();
    } catch (e) {
      console.error("Delete failed", e);
    }
  }

  async function onMarkDone(id) {
    try {
      await updateStatus(id, "DONE");
      await load();
    } catch (e) { console.error(e); }
  }

  const pageCount = Math.max(1, Math.ceil(total / size));

  return (
    <div className="rt-page">
      <div className="rt-header">
        <div className="rt-title">
          <h1>Repair Tickets</h1>
          <button className="btn btn-primary" onClick={openCreate}>
            <Plus size={18} /> <span>Tạo phiếu</span>
          </button>
        </div>
        <div className="rt-toolbar">
          <div className="searchbox">
            <Search size={16} />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tìm theo mã phiếu, IMEI, tên KH, SĐT..."
            />
          </div>

          <div className="filters">
            <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }}>
              <option value="">Tất cả trạng thái</option>
              {STATUS_OPTIONS.map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            <span className="sep">→</span>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            <button className="btn btn-ghost" title="Đổi dạng hiển thị" onClick={() => setGrid(v => !v)}>
              {grid ? <Columns3 size={16} /> : <LayoutGrid size={16} />}
            </button>
            <button className="btn btn-ghost" title="Tải lại" onClick={fetchData}>
              <RefreshCcw size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="rt-content">
        {loading ? (
          <div className="rt-loading"><Loader2 className="spin" /> Đang tải...</div>
        ) : items.length === 0 ? (
          <div className="rt-empty">
            <div className="art" />
            <h3>Chưa có phiếu sửa chữa</h3>
            <p>Hãy tạo mới một phiếu để bắt đầu quy trình tiếp nhận.</p>
            <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Tạo phiếu</button>
          </div>
        ) : grid ? (
          <div className="rt-grid">
            {items.map(it => (
              <article key={it.id} className="card">
                <header>
                  <span className={statusClass(it.status)}>{STATUS_OPTIONS.find(s => s.value === it.status)?.label || it.status}</span>
                  <strong>#{it.code || it.id}</strong>
                </header>
                <div className="meta">
                  <div><b>KH:</b> {it.customerName || it.customer?.fullName || it.customer?.name} <span className="muted">({it.customerPhone || it.customer?.phone})</span></div>
                  <div><b>Thiết bị:</b> {it.nameDevice || it.deviceName}</div>
                  <div><b>IMEI:</b> {it.IMEI || it.imei}</div>
                  <div className="issue"><b>Lỗi:</b> {it.issueDescription || it.description}</div>
                </div>
                <footer>
                  <div className="price">{currency(it.actualCost || it.totalCost)} đ</div>
                  <div className="actions">
                    <button className="icon" title="Xem" onClick={() => openDetail(it.id)}><Eye size={16} /></button>
                    <button className="icon" title="Sửa" onClick={() => openEdit(it.id)}><Pencil size={16} /></button>
                    <button className="icon danger" title="Xóa" onClick={() => onDelete(it.id)}><Trash2 size={16} /></button>
                    {it.status !== "DONE" && (
                      <button className="icon success" title="Đánh dấu hoàn thành" onClick={() => onMarkDone(it.id)}><CheckCircle2 size={16} /></button>
                    )}
                  </div>
                </footer>
              </article>
            ))}
          </div>
        ) : (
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
                {items.map(it => (
                  <tr key={it.id}>
                    <td>#{it.code || it.id}</td>
                    <td>
                      <div className="cell-2">
                        <div className="cell-strong">{it.customerName || it.customer?.fullName || it.customer?.name}</div>
                        <div className="muted">{it.customerPhone || it.customer?.phone}</div>
                      </div>
                    </td>
                    <td>{it.nameDevice || it.deviceName}</td>
                    <td className="mono">{it.IMEI || it.imei}</td>
                    <td className="ellipsis" title={it.issueDescription || it.description}>{it.issueDescription || it.description}</td>
                    <td>{it.assignedTechnicianName || it.technician?.name || "-"}</td>
                    <td>{it.createdAt?.slice(0, 10) || ""}</td>
                    <td>{it.dueDate?.slice(0, 10) || ""}</td>
                    <td><span className={statusClass(it.status)}>{STATUS_OPTIONS.find(s => s.value === it.status)?.label || it.status}</span></td>
                    <td className="mono">{currency(it.actualCost || it.totalCost)} đ</td>
                    <td className="actions">
                      <button className="icon" title="Xem" onClick={() => openDetail(it.id)}><Eye size={16} /></button>
                      <button className="icon" title="Sửa" onClick={() => openEdit(it.id)}><Pencil size={16} /></button>
                      <button className="icon danger" title="Xóa" onClick={() => onDelete(it.id)}><Trash2 size={16} /></button>
                      {it.status !== "DONE" && (
                        <button className="icon success" title="Hoàn thành" onClick={() => onMarkDone(it.id)}><CheckCircle2 size={16} /></button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {items.length > 0 && (
          <div className="rt-paging">
            <div className="count">Tổng: <b>{total}</b></div>
            <div className="pager">
              <button className="btn btn-ghost" disabled={page <= 0} onClick={() => setPage(p => Math.max(0, p - 1))}>‹ Trước</button>
              <span>{page + 1} / {pageCount}</span>
              <button className="btn btn-ghost" disabled={page + 1 >= pageCount} onClick={() => setPage(p => p + 1)}>Sau ›</button>
              <div className="size">
                <span>Kích thước</span>
                <select value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(0); }}>
                  {[10, 20, 50].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {open && (
        <div className="rt-modal" onMouseDown={(e) => { if (e.target.classList.contains("rt-modal")) setOpen(false); }}>
          <form className="rt-dialog" onSubmit={onSave}>
            <div className="dlg-head">
              <h3>{mode === "create" ? "Tạo phiếu sửa chữa" : mode === "edit" ? "Cập nhật phiếu" : "Chi tiết phiếu"}</h3>
              <button type="button" className="icon" onClick={() => setOpen(false)}><X size={18} /></button>
            </div>

            <div className="dlg-body">
              <section>
                <h4>Khách hàng</h4>
                <div className="field-row">
                  <label>Tìm KH</label>
                  <input
                    disabled={mode === "view"}
                    value={custKeyword}
                    onChange={(e) => setCustKeyword(e.target.value)}
                    placeholder="Nhập tên hoặc SĐT để tìm"
                  />
                </div>
                {custLoading ? (
                  <div className="muted">Đang tìm...</div>
                ) : custResults?.fullName ? (
                  <div className="cust-results">
                    {/* {custResults.slice(0, 5).map(c => (
                      <button type="button" key={c.id} onClick={() => { setForm({ ...form, customer: { id: c.id, name: c.name || c.fullName || "", phone: c.phone || "" } }); setCustKeyword(""); setCustResults([]); }}>
                        <div className="name">{c.name || c.fullName}</div>
                        <div className="muted">{c.phone}</div>
                      </button>
                    ))} */}

                  </div>
                ) : null}

                <div className="grid-2">
                  <div className="field">
                    <label>Tên KH</label>
                    <input
                      disabled={mode === "view"}
                      value={form.customer?.fullName || custResults?.fullName || ""}
                      onChange={(e) => setForm({ ...form, customer: { ...form.customer, fullName: e.target.value } })}
                      placeholder="Nhập họ và tên khách hàng"
                    />
                  </div>
                  <div className="field">
                    <label>SĐT</label>
                    <input
                      disabled={mode === "view"}
                      value={form.customer?.phone || custResults?.phone || ""}
                      onChange={(e) => setForm({ ...form, customer: { ...form.customer, phone: e.target.value } })}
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
                        disabled={mode === "view"}
                        value={form.customer?.email || ""}
                        onChange={(e) => setForm({ ...form, customer: { ...form.customer, email: e.target.value } })}
                        placeholder="Nhập email (tùy chọn)"
                      />
                    </div>
                    <div className="field">
                      <label>Địa chỉ</label>
                      <input
                        disabled={mode === "view"}
                        value={form.customer?.address || ""}
                        onChange={(e) => setForm({ ...form, customer: { ...form.customer, address: e.target.value } })}
                        placeholder="Nhập địa chỉ (tùy chọn)"
                      />
                    </div>
                  </div>
                )}
              </section>

              <section>
                <h4>Thiết bị</h4>
                <div className="grid-3">
                  <div className="field">
                    <label>Tên thiết bị</label>
                    <input 
                      disabled={mode === "view"} 
                      value={form.device.nameDevice} 
                      onChange={(e) => setForm({ ...form, device: { ...form.device, nameDevice: e.target.value } })}
                      placeholder="VD: iPhone 12 Pro Max" 
                    />
                  </div>
                  <div className="field">
                    <label>Thương hiệu</label>
                    <input 
                      disabled={mode === "view"} 
                      value={form.device.brand || ""} 
                      onChange={(e) => setForm({ ...form, device: { ...form.device, brand: e.target.value } })}
                      placeholder="VD: Apple, Samsung" 
                    />
                  </div>
                  <div className="field">
                    <label>Model</label>
                    <input 
                      disabled={mode === "view"} 
                      value={form.device.model || ""} 
                      onChange={(e) => setForm({ ...form, device: { ...form.device, model: e.target.value } })}
                      placeholder="VD: A2342" 
                    />
                  </div>
                </div>
                <div className="field">
                  <label>IMEI</label>
                  <input 
                    disabled={mode === "view"} 
                    value={form.device.imei} 
                    onChange={(e) => setForm({ ...form, device: { ...form.device, imei: e.target.value } })}
                    placeholder="Nhập số IMEI của thiết bị"
                  />
                </div>
                <div className="field">
                  <label>Lỗi ban đầu</label>
                  <textarea 
                    disabled={mode === "view"} 
                    rows={3} 
                    value={form.initialIssue} 
                    onChange={(e) => setForm({ ...form, initialIssue: e.target.value })}
                    placeholder="Mô tả chi tiết lỗi của thiết bị..." 
                  />
                </div>
              </section>

              <section>
                <h4>Sửa chữa</h4>
                <div className="grid-3">
                  <div className="field">
                    <label>Trạng thái</label>
                    <select disabled={mode === "view"} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                      {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>Mức độ ưu tiên</label>
                    <select disabled={mode === "view"} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                      {RepairPriority.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>Kỹ thuật viên</label>
                    <select disabled={mode === "view"} value={form.technicianId} onChange={(e) => setForm({ ...form, technicianId: e.target.value })}>
                      <option value="">-- Chọn KTV --</option>
                      {techs.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </div>
                </div>
                
                <div className="grid-3">
                  <div className="field">
                    <label>Ngày nhận</label>
                    <input 
                      type="datetime-local" 
                      disabled={mode === "view"} 
                      value={form.createdAt} 
                      onChange={(e) => setForm({ ...form, createdAt: e.target.value })} 
                    />
                  </div>
                  <div className="field">
                    <label>Hẹn trả</label>
                    <input 
                      type="datetime-local" 
                      disabled={mode === "view"} 
                      value={form.dueDate} 
                      onChange={(e) => setForm({ ...form, dueDate: e.target.value })} 
                    />
                  </div>
                  {mode === "edit" && (
                    <div className="field">
                      <label>Ngày hoàn thành</label>
                      <input 
                        type="datetime-local" 
                        disabled={mode === "view"} 
                        value={form.completedDate || ""} 
                        onChange={(e) => setForm({ ...form, completedDate: e.target.value })} 
                      />
                    </div>
                  )}
                </div>

                <div className="grid-3">
                  <div className="field">
                    <label>Chi phí linh kiện (đ)</label>
                    <input 
                      disabled={mode === "view"} 
                      type="number" 
                      min={0} 
                      value={form.partsCost} 
                      onChange={(e) => setForm({ ...form, partsCost: e.target.value })} 
                    />
                  </div>
                  <div className="field">
                    <label>Chi phí nhân công (đ)</label>
                    <input 
                      disabled={mode === "view"} 
                      type="number" 
                      min={0} 
                      value={form.laborCost} 
                      onChange={(e) => setForm({ ...form, laborCost: e.target.value })} 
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
                      disabled={mode === "view"}
                      value={String(form.underWarranty)}
                      onChange={(e) => setForm({ ...form, underWarranty: e.target.value === "true" })}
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
                    disabled={mode === "view"} 
                    rows={3} 
                    value={form.notes} 
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Ghi chú thêm về quá trình sửa chữa..." 
                  />
                </div>
              </section>
            </div>

            <div className="dlg-foot">
              <button type="button" className="btn" onClick={() => setOpen(false)}>Hủy</button>
              {mode !== "view" && (
                <button className="btn btn-primary" disabled={saving}>
                  {saving ? <Loader2 className="spin" size={16} /> : <Save size={16} />} <span>Lưu</span>
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Detail Modal */}
      {detailOpen && (
        <RepairTicketDetailNew
          ticketId={selectedTicketId}
          onClose={closeDetail}
          onEdit={(id) => {
            closeDetail();
            openEdit(id);
          }}
        />
      )}
    </div>
  );
}

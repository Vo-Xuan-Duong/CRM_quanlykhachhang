import { useState, useEffect, useMemo } from "react";
import { 
  getAllRepairTickets, 
  getRepairTicketById, 
  postRepairTicket, 
  putRepairTicket, 
  deleteRepairTicket, 
  updateRepairTicketStatus 
} from "../../../api/repairtickets";
import { postCustomer, searchCustomers } from "../../../api/customers";
import { mapTicketToForm, mapFormToCreatePayload, mapFormToUpdatePayload } from "../mappers";
import { getServerError } from "../utils";
import { DEFAULT_FORM } from "../constants";

export function useRepairTickets() {
  // Data state
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [loading, setLoading] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [status, setStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // UI state
  const [isGridView, setIsGridView] = useState(false);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [form, setForm] = useState({ ...DEFAULT_FORM });
  const [saving, setSaving] = useState(false);

  // Detail modal state
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState(null);

  // Customer search
  const [custKeyword, setCustKeyword] = useState("");
  const [custResults, setCustResults] = useState({});
  const [custLoading, setCustLoading] = useState(false);

  // Technicians (mock data for now)
  const [techs, setTechs] = useState([]);

  // Auto-calculate total cost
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

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery.trim()), 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch data when dependencies change
  useEffect(() => {
    fetchData();
  }, [page, size, debouncedQuery, status, dateFrom, dateTo]);

  // Customer live search
  useEffect(() => {
    let active = true;
    
    (async () => {
      try {
        setCustLoading(true);
        
        if (custKeyword.trim().length < 3) {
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
              fullName: res.fullName || prev.customer.fullName,
              phone: res.phone || prev.customer.phone,
            },
          }));
        }
      } catch (error) {
        console.error("Customer search error:", error);
      } finally {
        setCustLoading(false);
      }
    })();
    
    return () => { active = false; };
  }, [custKeyword]);

  // Fetch repair tickets data
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getAllRepairTickets(page, size);
      console.log("API Response:", res);
      
      // Handle different response structures
      if (res.content) {
        setItems(res.content || []);
        setTotal(res.totalElements || res.total || 0);
        setPage(res.number ?? res.page ?? 0);
        setSize(res.size ?? size);
      } else if (Array.isArray(res)) {
        setItems(res);
        setTotal(res.length);
        setPage(0);
      } else if (res.data) {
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
  };

  // Fetch ticket by ID
  const fetchTicketById = async (id) => {
    try {
      const response = await getRepairTicketById(id);
      console.log("Ticket detail API response:", response);
      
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

  // Create new ticket
  const createTicket = async (formData) => {
    try {
      // Ensure customer ID exists
      let customerId = formData.customer?.id;
      if (!customerId) {
        const newCustPayload = {
          fullName: (formData.customer?.fullName || "").trim(),
          phone: (formData.customer?.phone || "").replace(/\D/g, "")
        };
        const newCustomer = await postCustomer(newCustPayload);
        console.log("Created new customer:", newCustomer);
        customerId = newCustomer.data.id;
      }

      // Build payload using mapping function
      const formWithCustomerId = {
        ...formData,
        customer: { ...formData.customer, id: customerId }
      };
      
      const payload = mapFormToCreatePayload(formWithCustomerId);

      // Validate before sending
      if (!payload.customerId) throw new Error("customerId is required");
      if (!payload.nameDevice) throw new Error("nameDevice is required");
      if (!payload.issueDescription || payload.issueDescription.length < 3) {
        throw new Error("issueDescription is too short");
      }
      if (!payload.IMEI) throw new Error("IMEI is required");
      
      console.log("Create ticket payload:", payload);
      await postRepairTicket(payload);
    } catch (error) {
      console.error("Failed to create ticket:", error);
      throw error;
    }
  };

  // Update ticket
  const updateTicket = async (id, formData) => {
    try {
      const payload = mapFormToUpdatePayload(formData);
      console.log("Update ticket payload:", payload);
      await putRepairTicket(id, payload);
    } catch (error) {
      console.error("Failed to update ticket:", error);
      throw error;
    }
  };

  // Delete ticket
  const deleteTicket = async (id) => {
    try {
      await deleteRepairTicket(id);
    } catch (error) {
      console.error("Error deleting ticket:", error);
      throw error;
    }
  };

  // Update ticket status
  const updateStatus = async (id, status) => {
    try {
      await updateRepairTicketStatus(id, status);
    } catch (error) {
      console.error("Error updating status:", error);
      throw error;
    }
  };

  // Form validation
  const validateForm = () => {
    const errors = [];
    
    if (!form.customer?.fullName?.trim()) {
      errors.push("Tên khách hàng không được để trống");
    }
    if (!form.customer?.phone?.trim()) {
      errors.push("Số điện thoại không được để trống");
    }
    if (!form.device?.nameDevice?.trim()) {
      errors.push("Tên thiết bị không được để trống");
    }
    if (!form.device?.imei?.trim()) {
      errors.push("IMEI không được để trống");
    }
    if (!form.initialIssue?.trim()) {
      errors.push("Mô tả lỗi không được để trống");
    }
    
    if (modalMode === "edit") {
      if (form.partsCost < 0 || form.laborCost < 0) {
        errors.push("Chi phí không được âm");
      }
    }
    
    return errors;
  };

  // Actions
  const actions = {
    // Data actions
    fetchData,
    
    // Modal actions
    openCreateModal: () => {
      setModalMode("create");
      setForm({ ...DEFAULT_FORM });
      setModalOpen(true);
    },
    
    openEditModal: async (id) => {
      setModalMode("edit");
      setSaving(false);
      try {
        setModalOpen(true);
        const data = await fetchTicketById(id);
        const mappedData = mapTicketToForm(data);
        setForm(mappedData);
      } catch (e) {
        console.error(e);
        alert("Không thể tải dữ liệu phiếu sửa chữa");
      }
    },
    
    openDetailModal: (id) => {
      setSelectedTicketId(id);
      setDetailOpen(true);
    },
    
    closeModal: () => {
      setModalOpen(false);
      setForm({ ...DEFAULT_FORM });
    },
    
    closeDetailModal: () => {
      setDetailOpen(false);
      setSelectedTicketId(null);
    },
    
    // Form actions
    saveForm: async (e) => {
      e?.preventDefault?.();
      if (modalMode === "view") return;
      
      const validationErrors = validateForm();
      if (validationErrors.length > 0) {
        alert("Vui lòng kiểm tra lại:\n" + validationErrors.join("\n"));
        return;
      }
      
      setSaving(true);
      try {
        if (modalMode === "create") {
          await createTicket(form);
        } else if (modalMode === "edit") {
          if (!form.id) {
            throw new Error("ID phiếu không hợp lệ");
          }
          await updateTicket(form.id, form);
        }
        
        setModalOpen(false);
        setForm({ ...DEFAULT_FORM });
        await fetchData();
        
        alert(modalMode === "create" ? "Tạo phiếu thành công!" : "Cập nhật phiếu thành công!");
      } catch (e) {
        console.error("Save failed", e);
        const errorMessage = getServerError(e);
        alert(`${modalMode === "create" ? "Tạo" : "Cập nhật"} phiếu thất bại: ${errorMessage}`);
      } finally {
        setSaving(false);
      }
    },
    
    // CRUD actions
    deleteItem: async (id) => {
      if (!window.confirm("Xóa phiếu này?")) return;
      try {
        await deleteTicket(id);
        await fetchData();
      } catch (e) {
        console.error("Delete failed", e);
        alert("Xóa phiếu thất bại");
      }
    },
    
    markDone: async (id) => {
      try {
        await updateStatus(id, "DONE");
        await fetchData();
      } catch (e) {
        console.error(e);
        alert("Cập nhật trạng thái thất bại");
      }
    },
  };

  return {
    // State
    items,
    total,
    page,
    size,
    loading,
    searchQuery,
    status,
    dateFrom,
    dateTo,
    isGridView,
    modalOpen,
    modalMode,
    form,
    saving,
    detailOpen,
    selectedTicketId,
    custKeyword,
    custResults,
    custLoading,
    techs,
    totalCost,
    
    // Setters
    setPage,
    setSize,
    setSearchQuery,
    setStatus,
    setDateFrom,
    setDateTo,
    setIsGridView,
    setForm,
    setCustKeyword,
    
    // Actions
    ...actions,
  };
}

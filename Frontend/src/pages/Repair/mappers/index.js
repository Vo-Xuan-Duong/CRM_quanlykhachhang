// Data mapping functions for Repair Tickets

import { formatDateForInput } from '../utils';

// Map dữ liệu từ API response về form structure
export function mapTicketToForm(apiData) {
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

// Map dữ liệu từ form về API payload cho update
export function mapFormToUpdatePayload(formData) {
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
export function mapFormToCreatePayload(formData) {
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

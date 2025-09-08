// Repair Tickets Utility Functions

// Format currency for display
export function currency(n) {
  const val = Number(n || 0);
  return val.toLocaleString("vi-VN");
}

// Get status CSS class
export function statusClass(status) {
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

// Format date for datetime-local input
export function formatDateForInput(dateString) {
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

// Format date for display
export function formatDate(dateString) {
  if (!dateString) return "Chưa cập nhật";
  return new Date(dateString).toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "long", 
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Get server error message
export function getServerError(err) {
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
}

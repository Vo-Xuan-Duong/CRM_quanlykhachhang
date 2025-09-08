import api from "./customize-axios";

/**
 * API để quản lý khách hàng
 */

// Tạo khách hàng mới
export async function postCustomer(data) {
  try {
    const response = await api.post("/api/customers", data);
    return response;
  } catch (error) {
    console.error("Error creating customer:", error);
    throw error;
  }
}

// Tìm kiếm khách hàng theo số điện thoại
export async function searchCustomers(phone) {
  try {
    const response = await api.get(`/api/customers/phone/${phone}`);
    return response;
  } catch (error) {
    console.error("Error searching customers:", error);
    throw error;
  }
}

// Lấy danh sách tất cả khách hàng với phân trang
export async function getCustomers(params = {}) {
  try {
    const { page = 0, size = 10, sort = "id,desc" } = params;
    const response = await api.get("/api/customers", {
      params: { page, size, sort }
    });
    return response;
  } catch (error) {
    console.error("Error fetching customers:", error);
    throw error;
  }
}

// Lấy thông tin chi tiết khách hàng
export async function getCustomerById(id) {
  try {
    const response = await api.get(`/api/customers/${id}`);
    return response;
  } catch (error) {
    console.error("Error fetching customer:", error);
    throw error;
  }
}

// Cập nhật thông tin khách hàng
export async function updateCustomer(id, data) {
  try {
    const response = await api.put(`/api/customers/${id}`, data);
    return response;
  } catch (error) {
    console.error("Error updating customer:", error);
    throw error;
  }
}

// Xóa khách hàng
export async function deleteCustomer(id) {
  try {
    const response = await api.delete(`/api/customers/${id}`);
    return response;
  } catch (error) {
    console.error("Error deleting customer:", error);
    throw error;
  }
}
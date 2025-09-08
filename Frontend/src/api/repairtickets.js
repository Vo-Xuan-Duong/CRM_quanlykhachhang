import api from "./customize-axios";

/**
 * API để quản lý phiếu sửa chữa
 */

// Lấy danh sách tất cả phiếu sửa chữa với phân trang
export const getAllRepairTickets = async (page = 0, size = 10, filters = {}) => {
    try {
        const params = { page, size, ...filters };
        const response = await api.get("/api/v1/repair-tickets", { params });
        return response.data;
    } catch (error) {
        console.error("Error fetching repair tickets:", error);
        throw error;
    }
};

// Lấy thông tin chi tiết phiếu sửa chữa
export const getRepairTicketById = async (id) => {
    try {
        const response = await api.get(`/api/v1/repair-tickets/${id}`);
        return response;
    } catch (error) {
        console.error("Error fetching repair ticket:", error);
        throw error;
    }
};

// Tạo phiếu sửa chữa mới
export const postRepairTicket = async (data) => {
    try {
        const response = await api.post("/api/v1/repair-tickets", data);
        return response;
    } catch (error) {
        console.error("Error creating repair ticket:", error);
        throw error;
    }
};

// Cập nhật phiếu sửa chữa
export const putRepairTicket = async (id, data) => {
    try {
        const response = await api.put(`/api/v1/repair-tickets/${id}`, data);
        return response;
    } catch (error) {
        console.error("Error updating repair ticket:", error);
        throw error;
    }
};

// Xóa phiếu sửa chữa
export const deleteRepairTicket = async (id) => {
    try {
        const response = await api.delete(`/api/v1/repair-tickets/${id}`);
        return response;
    } catch (error) {
        console.error("Error deleting repair ticket:", error);
        throw error;
    }
};

// Cập nhật trạng thái phiếu sửa chữa
export const updateRepairTicketStatus = async (id, status) => {
    try {
        const response = await api.patch(`/api/v1/repair-tickets/${id}/status`, { status });
        return response;
    } catch (error) {
        console.error("Error updating repair ticket status:", error);
        throw error;
    }
};

// Tìm kiếm phiếu sửa chữa
export const searchRepairTickets = async (query, filters = {}) => {
    try {
        const params = { q: query, ...filters };
        const response = await api.get("/api/v1/repair-tickets/search", { params });
        return response;
    } catch (error) {
        console.error("Error searching repair tickets:", error);
        throw error;
    }
};


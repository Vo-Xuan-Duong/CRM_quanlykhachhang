import api from "./customize-axios";

/**
 * API để quản lý nhân viên
 */

const PREFIX = "/api/users";

// Utility function để map user data
function mapUserToEmployee(raw) {
    return {
        id: raw.id,
        name: raw.fullName || raw.name || "",
        fullName: raw.fullName || raw.name || "",
        email: raw.email || "",
        phone: raw.phone || "",
        department: raw.department || "",
        role: raw.role || raw.position || "",
        position: raw.role || raw.position || "",
        salary: raw.salary || 0,
        active: raw.active ?? true,
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
    };
}

// Lấy danh sách nhân viên với phân trang
export async function listUsers({ page = 1, size = 8, ...filters } = {}) {
    try {
        const params = {
            page: Math.max(0, page - 1),
            size,
            ...filters
        };
        const response = await api.get(PREFIX, { params });

        // Normalize response data
        const data = response?.data || response;
        const items = data?.content || data?.items || data || [];

        return {
            items: items.map(mapUserToEmployee),
            total: data?.totalElements || data?.total || items.length,
            page: data?.number || data?.page || 0,
            totalPages: data?.totalPages || Math.ceil((data?.total || items.length) / size),
            size: size
        };
    } catch (error) {
        console.error("Error fetching users:", error);
        throw error;
    }
}

// Lấy chi tiết nhân viên
export async function getUser(id) {
    try {
        const response = await api.get(`${PREFIX}/${id}`);
        const raw = response?.data || response;
        return mapUserToEmployee(raw);
    } catch (error) {
        console.error("Error fetching user:", error);
        throw error;
    }
}

// Tạo nhân viên mới
export async function createUser(payload) {
    try {
        const body = {
            fullName: payload.fullName || payload.name || "",
            email: payload.email || "",
            phone: payload.phone || "",
            role: payload.role || payload.position || "",
            isActive: typeof payload.isActive === "boolean" ? payload.isActive : true,
            username: payload.username || payload.email,
            password: payload.password || "123456",
            roleIds: Array.isArray(payload.roleIds) ? payload.roleIds : [],
        };
        const response = await api.post(PREFIX, body);
        const raw = response?.data || response;
        return mapUserToEmployee(raw);
    } catch (error) {
        console.error("Error creating user:", error);
        throw error;
    }
}

// Cập nhật nhân viên
export async function updateUser(id, payload) {
    try {
        const body = {
            fullName: payload.fullName || payload.name || "",
            email: payload.email || "",
            phone: payload.phone || "",
            department: payload.department || "",
            role: payload.role || payload.position || "",
            salary: payload.salary ?? 0,
            active: payload.active,
        };

        const response = await api.put(`${PREFIX}/${id}`, body);
        const raw = response?.data || response;
        return mapUserToEmployee(raw);
    } catch (error) {
        console.error("Error updating user:", error);
        throw error;
    }
}

// Xóa nhân viên
export async function deleteUser(id) {
    try {
        const response = await api.delete(`${PREFIX}/${id}`);
        return response;
    } catch (error) {
        console.error("Error deleting user:", error);
        throw error;
    }
}

// Tìm kiếm nhân viên
export async function searchUsers(query, filters = {}) {
    try {
        const params = { q: query, ...filters };
        const response = await api.get(`${PREFIX}/search`, { params });
        const data = response?.data || response;
        const items = data?.content || data?.items || data || [];

        return {
            items: items.map(mapUserToEmployee),
            total: data?.totalElements || data?.total || items.length,
        };
    } catch (error) {
        console.error("Error searching users:", error);
        throw error;
    }
}

// Cập nhật trạng thái active của nhân viên
export async function toggleUserStatus(id, active) {
    try {
        const response = await api.patch(`${PREFIX}/${id}/status`, { active });
        const raw = response?.data || response;
        return mapUserToEmployee(raw);
    } catch (error) {
        console.error("Error toggling user status:", error);
        throw error;
    }
}

// Kích hoạt user
export async function activateUser(id) {
    try {
        const response = await api.patch(`${PREFIX}/${id}/activate`);
        const raw = response?.data || response;
        return mapUserToEmployee(raw);
    } catch (error) {
        console.error("Error activating user:", error);
        throw error;
    }
}

// Vô hiệu hóa user
export async function deactivateUser(id) {
    try {
        const response = await api.patch(`${PREFIX}/${id}/deactivate`);
        const raw = response?.data || response;
        return mapUserToEmployee(raw);
    } catch (error) {
        console.error("Error deactivating user:", error);
        throw error;
    }
}

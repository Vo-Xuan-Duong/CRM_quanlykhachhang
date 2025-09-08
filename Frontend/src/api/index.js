// API Index - Export tất cả các API functions
import api, { setAuthToken, getAuthToken, clearAuth } from "./customize-axios";

// Export axios instance và helpers
export { api as default, setAuthToken, getAuthToken, clearAuth };

// Export Customer APIs
export * from "./customers";
export * from "./CustomerManagement";

// Export Order APIs - 🛒 THÊM EXPORT ORDER MANAGEMENT
export * from "./OrderManagement";

// Export Employee APIs  
export * from "./EmployeeManagement";

// Export Product APIs
export * from "./productPage";

// Export Repair Tickets APIs
export * from "./repairtickets";

// Export User/Auth APIs
export * from "./user";

// Constants
export const API_ENDPOINTS = {
    CUSTOMERS: "/api/customers",
    ORDERS: "/api/orders",  // 🛒 THÊM ENDPOINT ĐƠN HÀNG
    USERS: "/api/users",
    PRODUCTS: "/api/product-models",
    REPAIR_TICKETS: "/api/v1/repair-tickets",
    AUTH: {
        LOGIN: "/api/auth/login",
        REGISTER: "/api/auth/register",
        LOGOUT: "/api/auth/logout",
        FORGOT_PASSWORD: "/api/auth/forgot-password",
        RESET_PASSWORD: "/api/auth/reset-password",
        PROFILE: "/api/auth/profile",
        CHANGE_PASSWORD: "/api/auth/change-password",
        VERIFY: "/api/auth/verify",
        REFRESH: "/api/auth/refresh",
        ME: "/api/auth/me"
    },
    BRANDS: "/api/brands",
    CATEGORIES: "/api/categories"
};

// API Status codes
export const API_STATUS = {
    SUCCESS: 200,
    CREATED: 201,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    VALIDATION_ERROR: 422,
    SERVER_ERROR: 500
};

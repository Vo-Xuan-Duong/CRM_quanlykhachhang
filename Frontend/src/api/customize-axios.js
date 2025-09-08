import axios from "axios";

// Tạo axios instance với cấu hình mặc định
const instance = axios.create({
  baseURL: (import.meta?.env?.VITE_API_BASE || "http://localhost:8080").replace(/\/+$/, ""),
  timeout: 30000, // 30 seconds timeout
  headers: {
    "Content-Type": "application/json",
    "Accept": "application/json"
  },
});

// Request interceptor - thêm token vào header nếu có
instance.interceptors.request.use(
  function (config) {
    // Lấy token từ localStorage
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Log request (chỉ trong development)
    if (import.meta.env.DEV) {
      console.log(`🚀 Request: ${config.method?.toUpperCase()} ${config.url}`, config.data);
    }

    return config;
  },
  function (error) {
    console.error("Request Error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor - xử lý response và error
instance.interceptors.response.use(
  function (response) {
    // Log response (chỉ trong development)
    if (import.meta.env.DEV) {
      console.log(`✅ Response: ${response.config.method?.toUpperCase()} ${response.config.url}`, response.data);
    }

    // Trả về data thay vì toàn bộ response object
    return response.data;
  },
  function (error) {
    // Log error (chỉ trong development)
    if (import.meta.env.DEV) {
      console.error("Response Error:", error);
    }

    // Xử lý các loại lỗi khác nhau
    if (error.response) {
      const { status, data } = error.response;

      switch (status) {
        case 401:
          // Token hết hạn hoặc không hợp lệ
          localStorage.removeItem("access_token");
          localStorage.removeItem("user_info");
          // Redirect về trang login
          if (window.location.pathname !== "/login") {
            window.location.href = "/login";
          }
          break;

        case 403:
          // Không có quyền truy cập
          console.error("Không có quyền truy cập:", data?.message || "Forbidden");
          break;

        case 404:
          // Không tìm thấy resource
          console.error("Không tìm thấy:", data?.message || "Not Found");
          break;

        case 422:
          // Validation error
          console.error("Lỗi validation:", data?.errors || data?.message);
          break;

        case 500:
          // Server error
          console.error("Lỗi server:", data?.message || "Internal Server Error");
          break;

        default:
          console.error(`Lỗi HTTP ${status}:`, data?.message || error.message);
      }

      // Trả về error với format chuẩn
      return Promise.reject({
        status,
        message: data?.message || `HTTP Error ${status}`,
        errors: data?.errors || null,
        data: data
      });
    }
    else if (error.request) {
      // Network error
      console.error("Network Error:", error.message);
      return Promise.reject({
        status: 0,
        message: "Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng.",
        errors: null,
        data: null
      });
    }
    else {
      // Something else happened
      console.error("Unknown Error:", error.message);
      return Promise.reject({
        status: -1,
        message: error.message || "Đã xảy ra lỗi không xác định",
        errors: null,
        data: null
      });
    }
  }
);

// Helper functions
export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem("access_token", token);
    instance.defaults.headers.Authorization = `Bearer ${token}`;
  } else {
    localStorage.removeItem("access_token");
    delete instance.defaults.headers.Authorization;
  }
};

export const getAuthToken = () => {
  return localStorage.getItem("access_token");
};

export const clearAuth = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("user_info");
  delete instance.defaults.headers.Authorization;
};

// Export instance làm default
export default instance;

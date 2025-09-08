import api from "./customize-axios";

/**
 * API để quản lý authentication và user
 */

// Đăng ký user mới
export async function registerUser(payload) {
  try {
    console.log('Registering user with payload:', payload);
    const response = await api.post("/api/auth/register", payload);
    return response;
  } catch (error) {
    console.error("Error registering user:", error);
    throw error;
  }
}

// Đăng nhập user
export async function loginUser(credentials) {
  try {
    // Đảm bảo credentials có 'username' thay vì 'email'
    const payload = {
      username: credentials.username ?? credentials.email,
      password: credentials.password,
    };

    const response = await api.post("/api/auth/login", payload);

    // Lưu token và thông tin user nếu đăng nhập thành công
    if (response?.token || response?.accessToken) {
      const token = response.token || response.accessToken;
      localStorage.setItem("access_token", token);

      if (response.user) {
        localStorage.setItem("user_info", JSON.stringify(response.user));
      }

      // Set token vào axios header
      api.defaults.headers.Authorization = `Bearer ${token}`;
    }

    return response;
  } catch (error) {
    console.error("Error logging in:", error);
    throw error;
  }
}

// Đăng xuất user
export async function logoutUser() {
  try {
    // Gọi API logout nếu backend có endpoint này
    await api.post("/api/auth/logout");
  } catch (error) {
    console.error("Error calling logout API:", error);
    // Không throw error vì vẫn muốn clear local storage
  } finally {
    // Clear local storage và axios header
    localStorage.removeItem("access_token");
    localStorage.removeItem("user_info");
    delete api.defaults.headers.Authorization;
  }
}

// Yêu cầu reset password
export async function requestPasswordReset(usernameOrEmail) {
  try {
    const response = await api.post("/api/auth/forgot-password", {
      usernameOrEmail
    });
    return response;
  } catch (error) {
    console.error("Error requesting password reset:", error);
    throw error;
  }
}

// Reset password với token
export async function resetPassword(token, newPassword) {
  try {
    const response = await api.post("/api/auth/reset-password", {
      token,
      newPassword
    });
    return response;
  } catch (error) {
    console.error("Error resetting password:", error);
    throw error;
  }
}

// Lấy thông tin profile user hiện tại
export async function getCurrentUser() {
  try {
    const response = await api.get("/api/auth/me");
    return response;
  } catch (error) {
    console.error("Error fetching current user:", error);
    throw error;
  }
}

// Cập nhật profile user
export async function updateProfile(payload) {
  try {
    const response = await api.put("/api/auth/profile", payload);

    // Cập nhật thông tin user trong localStorage
    if (response?.user) {
      localStorage.setItem("user_info", JSON.stringify(response.user));
    }

    return response;
  } catch (error) {
    console.error("Error updating profile:", error);
    throw error;
  }
}

// Đổi password
export async function changePassword(oldPassword, newPassword) {
  try {
    const response = await api.post("/api/auth/change-password", {
      oldPassword,
      newPassword
    });
    return response;
  } catch (error) {
    console.error("Error changing password:", error);
    throw error;
  }
}

// Verify token
export async function verifyToken() {
  try {
    const response = await api.get("/api/auth/verify");
    return response;
  } catch (error) {
    console.error("Error verifying token:", error);
    throw error;
  }
}

// Refresh token
export async function refreshToken() {
  try {
    const refreshToken = localStorage.getItem("refresh_token");
    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    const response = await api.post("/api/auth/refresh", {
      refreshToken
    });

    // Cập nhật token mới
    if (response?.token || response?.accessToken) {
      const token = response.token || response.accessToken;
      localStorage.setItem("access_token", token);
      api.defaults.headers.Authorization = `Bearer ${token}`;
    }

    return response;
  } catch (error) {
    console.error("Error refreshing token:", error);
    // Nếu refresh token thất bại, logout user
    logoutUser();
    throw error;
  }
}

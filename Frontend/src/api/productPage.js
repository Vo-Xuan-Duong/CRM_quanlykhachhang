import api from "./customize-axios";

/**
 * API để quản lý sản phẩm
 */

const PREFIX = "/api/product-models";

// Chuẩn hoá dữ liệu trả về về dạng { items, page, totalPages, totalItems }
function normalizePaged(data) {
  const box = data?.data ?? data;

  // Spring Data Page
  if (Array.isArray(box?.content)) {
    return {
      items: box.content,
      page: (typeof box.number === "number" ? box.number : 0),
      totalPages: box.totalPages ?? 1,
      totalItems: box.totalElements ?? box.content.length,
    };
  }
  // Dạng tuỳ biến: {items, page, totalPages, total}
  if (Array.isArray(box?.items)) {
    return {
      items: box.items,
      page: box.page ?? 0,
      totalPages: box.totalPages ?? 1,
      totalItems: box.total ?? box.items.length,
    };
  }
  // Trả mảng thô
  if (Array.isArray(box)) {
    return { items: box, page: 0, totalPages: 1, totalItems: box.length };
  }
  return { items: [], page: 0, totalPages: 1, totalItems: 0 };
}

// Lấy danh sách sản phẩm với phân trang
export async function listProducts({
  page = 1,       // UI 1-based
  size = 15,
  sortBy = "name",
  sortDir = "asc",
  category,
  brandId,
  active,         // true/false cho trạng thái
} = {}) {
  try {
    const params = {
      page: Math.max(0, page - 1), // API 0-based
      size,
      sort: `${sortBy},${sortDir}`,
    };

    if (category) params.category = category;
    if (brandId) params.brandId = brandId;
    if (typeof active === "boolean") params.active = active;

    const response = await api.get(PREFIX, { params });
    return normalizePaged(response);
  } catch (error) {
    console.error("Error fetching products:", error);
    throw error;
  }
}

// Lấy thông tin chi tiết sản phẩm
export async function getProduct(id) {
  try {
    const response = await api.get(`${PREFIX}/${id}`);
    return response?.data ?? response;
  } catch (error) {
    console.error("Error fetching product:", error);
    throw error;
  }
}

// Tạo sản phẩm mới
export async function createProduct(payload) {
  try {
    const response = await api.post(PREFIX, payload);
    return response?.data ?? response;
  } catch (error) {
    console.error("Error creating product:", error);
    throw error;
  }
}

// Cập nhật sản phẩm
export async function updateProduct(id, payload) {
  try {
    const response = await api.put(`${PREFIX}/${id}`, payload);
    return response?.data ?? response;
  } catch (error) {
    console.error("Error updating product:", error);
    throw error;
  }
}

// Xóa sản phẩm
export async function deleteProduct(id) {
  try {
    const response = await api.delete(`${PREFIX}/${id}`);
    return response;
  } catch (error) {
    console.error("Error deleting product:", error);
    throw error;
  }
}

// Tìm kiếm sản phẩm
export async function searchProducts(query, filters = {}) {
  try {
    const params = { q: query, ...filters };
    const response = await api.get(`${PREFIX}/search`, { params });
    return normalizePaged(response);
  } catch (error) {
    console.error("Error searching products:", error);
    throw error;
  }
}

// Lấy danh sách thương hiệu
export async function getBrands() {
  try {
    const response = await api.get("/api/brands");
    return response?.data ?? response;
  } catch (error) {
    console.error("Error fetching brands:", error);
    throw error;
  }
}

// Lấy danh sách danh mục
export async function getCategories() {
  try {
    const response = await api.get("/api/categories");
    return response?.data ?? response;
  } catch (error) {
    console.error("Error fetching categories:", error);
    throw error;
  }
}

// Import sản phẩm từ Excel
export async function importProductsFromExcel(file) {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post(`${PREFIX}/import`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response?.data ?? response;
  } catch (error) {
    console.error("Error importing products:", error);
    throw error;
  }
}

// Export sản phẩm ra Excel
export async function exportProductsToExcel(filters = {}) {
  try {
    const response = await api.get(`${PREFIX}/export`, {
      params: filters,
      responseType: "blob",
    });
    return response;
  } catch (error) {
    console.error("Error exporting products:", error);
    throw error;
  }
}

// Kích hoạt sản phẩm
export async function activateProduct(id) {
  try {
    const response = await api.patch(`${PREFIX}/${id}/activate`);
    return response?.data ?? response;
  } catch (error) {
    console.error("Error activating product:", error);
    throw error;
  }
}

// Vô hiệu hóa sản phẩm
export async function deactivateProduct(id) {
  try {
    const response = await api.patch(`${PREFIX}/${id}/deactivate`);
    return response?.data ?? response;
  } catch (error) {
    console.error("Error deactivating product:", error);
    throw error;
  }
}

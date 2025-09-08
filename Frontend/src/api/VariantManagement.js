import api from "./customize-axios";

// ===== VARIANT MANAGEMENT API =====

/**
 * GET /api/variant/{id} - Lấy thông tin biến thể theo ID
 * @param {string} id - Variant ID
 * @returns {Promise} API response
 */
export const getVariantById = async (id) => {
    try {
        const response = await api.get(`/api/variant/${id}`);
        return {
            success: true,
            data: response.data,
            message: "Lấy thông tin biến thể thành công"
        };
    } catch (error) {
        console.error("Error getting variant by ID:", error);
        return {
            success: false,
            message: error.response?.data?.message || "Lỗi khi lấy thông tin biến thể",
            error: error.response?.data || error.message
        };
    }
};

/**
 * GET /api/variant - Lấy danh sách biến thể
 * @param {Object} params - Query parameters
 * @returns {Promise} API response
 */
export const getVariantList = async (params = {}) => {
    try {
        const response = await api.get("/api/variant", { params });
        return {
            success: true,
            data: response.data,
            message: "Lấy danh sách biến thể thành công"
        };
    } catch (error) {
        console.error("Error getting variant list:", error);
        return {
            success: false,
            message: error.response?.data?.message || "Lỗi khi lấy danh sách biến thể",
            error: error.response?.data || error.message
        };
    }
};

/**
 * GET /api/variant/search - Tìm kiếm biến thể
 * @param {Object} searchParams - Search parameters
 * @returns {Promise} API response
 */
export const searchVariants = async (searchParams = {}) => {
    try {
        const response = await api.get("/api/variant/search", { params: searchParams });
        return {
            success: true,
            data: response.data,
            message: "Tìm kiếm biến thể thành công"
        };
    } catch (error) {
        console.error("Error searching variants:", error);
        return {
            success: false,
            message: error.response?.data?.message || "Lỗi khi tìm kiếm biến thể",
            error: error.response?.data || error.message
        };
    }
};

/**
 * GET /api/variant/product-model/{productModelId} - Lấy biến thể theo mẫu sản phẩm
 * @param {string} productModelId - Product Model ID
 * @returns {Promise} API response
 */
export const getVariantsByProductModel = async (productModelId) => {
    try {
        const response = await api.get(`/api/variant/product-model/${productModelId}`);
        return {
            success: true,
            data: response.data,
            message: "Lấy biến thể theo mẫu sản phẩm thành công"
        };
    } catch (error) {
        console.error("Error getting variants by product model:", error);
        return {
            success: false,
            message: error.response?.data?.message || "Lỗi khi lấy biến thể theo mẫu sản phẩm",
            error: error.response?.data || error.message
        };
    }
};

/**
 * GET /api/variant/brand/{brandId} - Lấy biến thể theo thương hiệu
 * @param {string} brandId - Brand ID
 * @returns {Promise} API response
 */
export const getVariantsByBrand = async (brandId) => {
    try {
        const response = await api.get(`/api/variant/brand/${brandId}`);
        return {
            success: true,
            data: response.data,
            message: "Lấy biến thể theo thương hiệu thành công"
        };
    } catch (error) {
        console.error("Error getting variants by brand:", error);
        return {
            success: false,
            message: error.response?.data?.message || "Lỗi khi lấy biến thể theo thương hiệu",
            error: error.response?.data || error.message
        };
    }
};

/**
 * GET /api/variant/barcode/{barcode} - Lấy biến thể theo mã barcode
 * @param {string} barcode - Barcode
 * @returns {Promise} API response
 */
export const getVariantByBarcode = async (barcode) => {
    try {
        const response = await api.get(`/api/variant/barcode/${barcode}`);
        return {
            success: true,
            data: response.data,
            message: "Lấy biến thể theo barcode thành công"
        };
    } catch (error) {
        console.error("Error getting variant by barcode:", error);
        return {
            success: false,
            message: error.response?.data?.message || "Lỗi khi lấy biến thể theo barcode",
            error: error.response?.data || error.message
        };
    }
};

/**
 * GET /api/variant/IMEI/{IMEI} - Lấy biến thể theo mã IMEI
 * @param {string} imei - IMEI code
 * @returns {Promise} API response
 */
export const getVariantByIMEI = async (imei) => {
    try {
        const response = await api.get(`/api/variant/IMEI/${imei}`);
        return {
            success: true,
            data: response.data,
            message: "Lấy biến thể theo mã IMEI thành công"
        };
    } catch (error) {
        console.error("Error getting variant by IMEI:", error);
        return {
            success: false,
            message: error.response?.data?.message || "Lỗi khi lấy biến thể theo mã IMEI",
            error: error.response?.data || error.message
        };
    }
};

/**
 * POST /api/variant - Tạo variant mới
 * @param {Object} variantData - Variant data
 * @returns {Promise} API response
 */
export const createVariant = async (variantData) => {
    try {
        const response = await api.post("/api/variant", variantData);
        return {
            success: true,
            data: response.data,
            message: "Tạo variant mới thành công"
        };
    } catch (error) {
        console.error("Error creating variant:", error);
        return {
            success: false,
            message: error.response?.data?.message || "Lỗi khi tạo variant mới",
            error: error.response?.data || error.message
        };
    }
};

/**
 * PUT /api/variant/{id} - Cập nhật biến thể
 * @param {string} id - Variant ID
 * @param {Object} variantData - Updated variant data
 * @returns {Promise} API response
 */
export const updateVariant = async (id, variantData) => {
    try {
        const response = await api.put(`/api/variant/${id}`, variantData);
        return {
            success: true,
            data: response.data,
            message: "Cập nhật biến thể thành công"
        };
    } catch (error) {
        console.error("Error updating variant:", error);
        return {
            success: false,
            message: error.response?.data?.message || "Lỗi khi cập nhật biến thể",
            error: error.response?.data || error.message
        };
    }
};

/**
 * PUT /api/variant/{id}/deactivate - Vô hiệu hóa biến thể
 * @param {string} id - Variant ID
 * @returns {Promise} API response
 */
export const deactivateVariant = async (id) => {
    try {
        const response = await api.put(`/api/variant/${id}/deactivate`);
        return {
            success: true,
            data: response.data,
            message: "Vô hiệu hóa biến thể thành công"
        };
    } catch (error) {
        console.error("Error deactivating variant:", error);
        return {
            success: false,
            message: error.response?.data?.message || "Lỗi khi vô hiệu hóa biến thể",
            error: error.response?.data || error.message
        };
    }
};

/**
 * PUT /api/variant/{id}/activate - Kích hoạt biến thể
 * @param {string} id - Variant ID
 * @returns {Promise} API response
 */
export const activateVariant = async (id) => {
    try {
        const response = await api.put(`/api/variant/${id}/activate`);
        return {
            success: true,
            data: response.data,
            message: "Kích hoạt biến thể thành công"
        };
    } catch (error) {
        console.error("Error activating variant:", error);
        return {
            success: false,
            message: error.response?.data?.message || "Lỗi khi kích hoạt biến thể",
            error: error.response?.data || error.message
        };
    }
};

// Export all functions as default
export default {
    getVariantById,
    getVariantList,
    searchVariants,
    getVariantsByProductModel,
    getVariantsByBrand,
    getVariantByBarcode,
    getVariantByIMEI,
    createVariant,
    updateVariant,
    deactivateVariant,
    activateVariant
};

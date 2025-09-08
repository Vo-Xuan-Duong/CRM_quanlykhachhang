import customizeAxios from "./customize-axios";
import QRCode from 'qrcode';

// ===== PAYMENT MANAGEMENT API =====

// Base API instance
const api = customizeAxios;

// Helper function to create standardized response
const createResponse = (success, data, message = '') => {
    return {
        success,
        data,
        message
    };
};

// Helper function to extract error message
const getErrorMessage = (error) => {
    if (error.response?.data?.message) {
        return error.response.data.message;
    }
    if (error.response?.data?.error) {
        return error.response.data.error;
    }
    if (error.message) {
        return error.message;
    }
    return 'Có lỗi xảy ra khi gọi API';
};

/**
 * Get all payments with filtering and pagination
 * @param {Object} params - Filter parameters
 * @param {number} params.page - Page number (0-based)
 * @param {number} params.size - Page size (default: 10)
 * @param {string} params.status - Payment status filter
 * @param {string} params.method - Payment method filter
 * @param {string} params.type - Payment type filter
 * @param {string} params.search - Search keyword
 * @param {string} params.sortBy - Sort field
 * @param {string} params.sortDirection - Sort direction (asc/desc)
 * @returns {Promise} Response with payments list and pagination info
 */
const getAllPayments = async (params = {}) => {
    try {
        console.log("🔄 [PaymentAPI] Calling getAllPayments with params:", params);

        // Default pagination parameters
        const defaultParams = {
            page: 0,
            size: 10,
            sortBy: 'createdAt',
            sortDirection: 'desc'
        };

        // Merge with provided params
        const queryParams = { ...defaultParams, ...params };

        // Clean up undefined/null values
        Object.keys(queryParams).forEach(key => {
            if (queryParams[key] === undefined || queryParams[key] === null || queryParams[key] === '') {
                delete queryParams[key];
            }
        });

        console.log("📋 [PaymentAPI] Final query params:", queryParams);

        const response = await api.get("/payments", {
            params: queryParams
        });

        console.log("✅ [PaymentAPI] getAllPayments response:", response);

        // Extract pagination info from response
        const responseData = response.data;
        const paginationInfo = {
            content: responseData.content || responseData, // Handle both paginated and non-paginated responses
            totalElements: responseData.totalElements || responseData.length || 0,
            totalPages: responseData.totalPages || Math.ceil((responseData.length || 0) / queryParams.size),
            currentPage: responseData.number || queryParams.page,
            pageSize: responseData.size || queryParams.size,
            hasNext: responseData.hasNext || (responseData.number || 0) < (responseData.totalPages || 1) - 1,
            hasPrevious: responseData.hasPrevious || (responseData.number || 0) > 0,
            isFirst: responseData.first !== undefined ? responseData.first : (responseData.number || 0) === 0,
            isLast: responseData.last !== undefined ? responseData.last : (responseData.number || 0) === (responseData.totalPages || 1) - 1
        };

        return createResponse(true, paginationInfo, 'Lấy dữ liệu thanh toán thành công');
    } catch (error) {
        console.error("❌ [PaymentAPI] getAllPayments error:", error);
        return createResponse(false, null, getErrorMessage(error));
    }
};

/**
 * Get payment by ID
 * @param {string|number} id - Payment ID
 * @returns {Promise} Response with payment details
 */
const getPaymentById = async (id) => {
    try {
        console.log("🔄 [PaymentAPI] Getting payment by ID:", id);
        const response = await api.get(`/payments/${id}`);
        console.log("✅ [PaymentAPI] getPaymentById response:", response);
        return createResponse(true, response.data, 'Lấy thông tin thanh toán thành công');
    } catch (error) {
        console.error("❌ [PaymentAPI] getPaymentById error:", error);
        return createResponse(false, null, getErrorMessage(error));
    }
};

/**
 * Create a new payment
 * @param {Object} paymentData - Payment data
 * @returns {Promise} Response with created payment
 */
const createPayment = async (paymentData) => {
    try {
        console.log("🔄 [PaymentAPI] Creating payment:", paymentData);
        const response = await api.post('/payments', {
            orderId: paymentData.orderId,
            amount: paymentData.amount,
            method: paymentData.method,
            customer: paymentData.customer, // { fullName, phone }
            note: paymentData.note
        });
        console.log("✅ [PaymentAPI] createPayment response:", response);
        return createResponse(true, response.data, 'Tạo thanh toán thành công');
    } catch (error) {
        console.error("❌ [PaymentAPI] createPayment error:", error);
        return createResponse(false, null, getErrorMessage(error));
    }
};

/**
 * Update a payment
 * @param {string|number} id - Payment ID
 * @param {Object} paymentData - Updated payment data
 * @returns {Promise} Response with updated payment
 */
const updatePayment = async (id, paymentData) => {
    try {
        console.log("🔄 [PaymentAPI] Updating payment:", id, paymentData);
        const response = await api.put(`/payments/${id}`, paymentData);
        console.log("✅ [PaymentAPI] updatePayment response:", response);
        return createResponse(true, response.data, 'Cập nhật thanh toán thành công');
    } catch (error) {
        console.error("❌ [PaymentAPI] updatePayment error:", error);
        return createResponse(false, null, getErrorMessage(error));
    }
};

/**
 * Delete a payment
 * @param {string|number} id - Payment ID
 * @returns {Promise} Response with deletion result
 */
const deletePayment = async (id) => {
    try {
        console.log("🔄 [PaymentAPI] Deleting payment:", id);
        const response = await api.delete(`/payments/${id}`);
        console.log("✅ [PaymentAPI] deletePayment response:", response);
        return createResponse(true, response.data, 'Xóa thanh toán thành công');
    } catch (error) {
        console.error("❌ [PaymentAPI] deletePayment error:", error);
        return createResponse(false, null, getErrorMessage(error));
    }
};

/**
 * Bulk delete payments
 * @param {Array} ids - Array of payment IDs
 * @returns {Promise} Response with deletion result
 */
const bulkDeletePayments = async (ids) => {
    try {
        console.log("🔄 [PaymentAPI] Bulk deleting payments:", ids);
        const response = await api.delete('/payments/bulk', {
            data: { ids }
        });
        console.log("✅ [PaymentAPI] bulkDeletePayments response:", response);
        return createResponse(true, response.data, 'Xóa thanh toán thành công');
    } catch (error) {
        console.error("❌ [PaymentAPI] bulkDeletePayments error:", error);
        return createResponse(false, null, getErrorMessage(error));
    }
};

/**
 * Complete a payment
 * @param {string|number} id - Payment ID
 * @returns {Promise} Response with updated payment
 */
const completePayment = async (id) => {
    try {
        console.log("🔄 [PaymentAPI] Completing payment:", id);
        const response = await api.patch(`/payments/${id}/complete`);
        console.log("✅ [PaymentAPI] completePayment response:", response);
        return createResponse(true, response.data, 'Hoàn thành thanh toán thành công');
    } catch (error) {
        console.error("❌ [PaymentAPI] completePayment error:", error);
        return createResponse(false, null, getErrorMessage(error));
    }
};

/**
 * Cancel a payment
 * @param {string|number} id - Payment ID
 * @returns {Promise} Response with updated payment
 */
const cancelPayment = async (id) => {
    try {
        console.log("🔄 [PaymentAPI] Canceling payment:", id);
        const response = await api.patch(`/payments/cancel/${id}`);
        console.log("✅ [PaymentAPI] cancelPayment response:", response);
        return createResponse(true, response.data, 'Hủy thanh toán thành công');
    } catch (error) {
        console.error("❌ [PaymentAPI] cancelPayment error:", error);
        return createResponse(false, null, getErrorMessage(error));
    }
};

// Helper functions for UI formatting
const formatPaymentStatus = (status) => {
    const statusMap = {
        'COMPLETED': 'Hoàn thành',
        'PENDING': 'Đang xử lý',
        'FAILED': 'Thất bại',
        'REVIEW': 'Chờ xác nhận',
        'CANCELED': 'Đã hủy'
    };
    return statusMap[status] || status;
};

const formatPaymentMethod = (method) => {
    const methodMap = {
        'CASH': 'Tiền mặt',
        'CARD': 'Thẻ tín dụng',
        'MOMO': 'Ví MoMo',
        'BANK_TRANSFER': 'Chuyển khoản ngân hàng',
        'QR': 'Quét mã QR',
        'VNPAY': 'VNPay'
    };
    return methodMap[method] || method;
};

const formatPaymentType = (type) => {
    const typeMap = {
        'ORDER': 'Thanh toán đơn hàng',
        'REFUND': 'Hoàn tiền',
        'OTHER': 'Khác'
    };
    return typeMap[type] || type;
};

/**
 * Generate QR Code from MoMo deeplink URL
 * @param {string} qrCodeUrl - MoMo deeplink URL
 * @param {Object} options - QR generation options
 * @returns {Promise<string>} Base64 QR code image
 */
const generateQRFromMoMoURL = async (qrCodeUrl, options = {}) => {
    try {
        console.log("🔄 [PaymentQR] Generating QR from MoMo URL:", qrCodeUrl);

        // Validate MoMo deeplink format
        if (!qrCodeUrl || !qrCodeUrl.startsWith('momo://')) {
            throw new Error('Invalid MoMo deeplink format');
        }

        // Default QR options
        const defaultOptions = {
            width: 256,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            },
            errorCorrectionLevel: 'M'
        };

        const qrOptions = { ...defaultOptions, ...options };

        // Generate QR code from deeplink
        const qrCodeDataURL = await QRCode.toDataURL(qrCodeUrl, qrOptions);

        console.log("✅ [PaymentQR] QR code generated successfully");
        console.log("📊 [PaymentQR] QR data length:", qrCodeDataURL.length);

        return createResponse(true, {
            qrCodeDataURL,
            sourceURL: qrCodeUrl,
            type: 'momo_deeplink',
            generatedAt: new Date().toISOString()
        }, 'Tạo mã QR MoMo thành công');

    } catch (error) {
        console.error("❌ [PaymentQR] Error generating QR code:", error);
        return createResponse(false, null, getErrorMessage(error));
    }
};

/**
 * Test function to generate QR from sample MoMo deeplink
 * @returns {Promise<string>} Test QR code
 */
const testMoMoQRGeneration = async () => {
    const testDeeplink = "momo://app?action=payWithApp&isScanQR=true&serviceType=qr&sid=TU9NT05QVUIyMDIxMDYyOXxUWE4yMDI1MDkwNy00ZjU2OWYxZS0x&v=3.0";

    console.log("🧪 [PaymentQR] Testing MoMo QR generation with deeplink:", testDeeplink);

    return await generateQRFromMoMoURL(testDeeplink);
};

// ===== PAGINATION UTILITIES =====

/**
 * Build pagination parameters for API calls
 * @param {number} page - Current page (0-based)
 * @param {number} size - Page size
 * @param {Object} filters - Additional filters
 * @param {Object} sort - Sort configuration
 * @returns {Object} Formatted parameters for API
 */
const buildPaginationParams = (page = 0, size = 10, filters = {}, sort = {}) => {
    const params = {
        page: Math.max(0, page), // Ensure page is not negative
        size: Math.min(Math.max(1, size), 100), // Limit size between 1-100
        ...filters
    };

    // Add sorting if provided
    if (sort.field) {
        params.sortBy = sort.field;
        params.sortDirection = sort.direction || 'desc';
    }

    return params;
};

/**
 * Calculate pagination info for UI components
 * @param {Object} paginationData - Pagination data from API response
 * @returns {Object} Calculated pagination info
 */
const calculatePaginationInfo = (paginationData) => {
    const {
        currentPage = 0,
        totalPages = 0,
        totalElements = 0,
        pageSize = 10
    } = paginationData;

    const startItem = currentPage * pageSize + 1;
    const endItem = Math.min((currentPage + 1) * pageSize, totalElements);

    return {
        currentPage: currentPage + 1, // Convert to 1-based for UI
        totalPages,
        totalElements,
        pageSize,
        startItem: totalElements > 0 ? startItem : 0,
        endItem: totalElements > 0 ? endItem : 0,
        hasNext: currentPage < totalPages - 1,
        hasPrevious: currentPage > 0,
        isFirst: currentPage === 0,
        isLast: currentPage === totalPages - 1
    };
};

// Export all functions
const PaymentAPI = {
    // Core API functions
    getAllPayments,
    getPaymentById,
    createPayment,
    updatePayment,
    deletePayment,
    bulkDeletePayments,
    completePayment,
    cancelPayment,

    // Formatting functions
    formatPaymentStatus,
    formatPaymentMethod,
    formatPaymentType,

    // QR Code functions
    generateQRFromMoMoURL,
    testMoMoQRGeneration,

    // Pagination utilities
    buildPaginationParams,
    calculatePaginationInfo
};

// ===== USAGE EXAMPLES =====

/**
 * Example: Get payments with pagination and filters
 * 
 * // Basic pagination
 * const result = await PaymentAPI.getAllPayments({ page: 0, size: 20 });
 * 
 * // With filters
 * const filteredResult = await PaymentAPI.getAllPayments({
 *     page: 1,
 *     size: 10,
 *     status: 'COMPLETED',
 *     method: 'MOMO',
 *     search: 'John Doe'
 * });
 * 
 * // With sorting
 * const sortedResult = await PaymentAPI.getAllPayments({
 *     page: 0,
 *     size: 15,
 *     sortBy: 'amount',
 *     sortDirection: 'desc'
 * });
 * 
 * // Using utility functions
 * const params = PaymentAPI.buildPaginationParams(2, 20, { status: 'PENDING' }, { field: 'createdAt', direction: 'asc' });
 * const result = await PaymentAPI.getAllPayments(params);
 * const paginationInfo = PaymentAPI.calculatePaginationInfo(result.data);
 */

export default PaymentAPI;

import customizeAxios from "./customize-axios";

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
 * @returns {Promise} Response with payments list
 */
const getAllPayments = async (params = {}) => {
    try {
        console.log("🔄 [PaymentAPI] Calling getAllPayments with params:", params);

        const response = await api.get("/payments", {
            params: {
                status: params.status || '',
                method: params.method || '',
                type: params.type || '',
                dateFrom: params.dateFrom || '',
                dateTo: params.dateTo || '',
                page: params.page || 1,
                limit: params.limit || 20,
                search: params.search || '',
                sort: params.sort || 'createdAt:desc'
            }
        });

        console.log("✅ [PaymentAPI] getAllPayments response:", response);
        return createResponse(true, response.data, 'Lấy dữ liệu thanh toán thành công');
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
        const response = await api.patch(`/payments/${id}/cancel`);
        console.log("✅ [PaymentAPI] cancelPayment response:", response);
        return createResponse(true, response.data, 'Hủy thanh toán thành công');
    } catch (error) {
        console.error("❌ [PaymentAPI] cancelPayment error:", error);
        return createResponse(false, null, getErrorMessage(error));
    }
};

/**
 * Get revenue report
 * @param {Object} params - Report parameters
 * @returns {Promise} Response with revenue data
 */
const getRevenueReport = async (params = {}) => {
    try {
        console.log("🔄 [PaymentAPI] Getting revenue report:", params);
        const response = await api.get("/payments/reports/revenue", {
            params: {
                period: params.period || 'monthly',
                dateFrom: params.dateFrom || '',
                dateTo: params.dateTo || ''
            }
        });
        console.log("✅ [PaymentAPI] getRevenueReport response:", response);
        return createResponse(true, response.data, 'Lấy báo cáo doanh thu thành công');
    } catch (error) {
        console.error("❌ [PaymentAPI] getRevenueReport error:", error);
        return createResponse(false, null, getErrorMessage(error));
    }
};

/**
 * Get revenue by payment method
 * @param {Object} params - Report parameters
 * @returns {Promise} Response with revenue by method data
 */
const getRevenueByMethod = async (params = {}) => {
    try {
        console.log("🔄 [PaymentAPI] Getting revenue by method:", params);
        const response = await api.get("/payments/reports/revenue/method", {
            params: {
                dateFrom: params.dateFrom || '',
                dateTo: params.dateTo || ''
            }
        });
        console.log("✅ [PaymentAPI] getRevenueByMethod response:", response);
        return createResponse(true, response.data, 'Lấy báo cáo doanh thu theo phương thức thành công');
    } catch (error) {
        console.error("❌ [PaymentAPI] getRevenueByMethod error:", error);
        return createResponse(false, null, getErrorMessage(error));
    }
};

/**
 * Get payments by order ID
 * @param {string|number} orderId - Order ID
 * @returns {Promise} Response with order payments
 */
const getPaymentsByOrder = async (orderId) => {
    try {
        console.log("🔄 [PaymentAPI] Getting payments by order:", orderId);
        const response = await api.get(`/payments/order/${orderId}`);
        console.log("✅ [PaymentAPI] getPaymentsByOrder response:", response);
        return createResponse(true, response.data, 'Lấy thanh toán theo đơn hàng thành công');
    } catch (error) {
        console.error("❌ [PaymentAPI] getPaymentsByOrder error:", error);
        return createResponse(false, null, getErrorMessage(error));
    }
};

/**
 * Get payments by customer ID
 * @param {string|number} customerId - Customer ID
 * @returns {Promise} Response with customer payments
 */
const getPaymentsByCustomer = async (customerId) => {
    try {
        console.log("🔄 [PaymentAPI] Getting payments by customer:", customerId);
        const response = await api.get(`/payments/customer/${customerId}`);
        console.log("✅ [PaymentAPI] getPaymentsByCustomer response:", response);
        return createResponse(true, response.data, 'Lấy thanh toán theo khách hàng thành công');
    } catch (error) {
        console.error("❌ [PaymentAPI] getPaymentsByCustomer error:", error);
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

// Export all functions
const PaymentAPI = {
    getAllPayments,
    getPaymentById,
    createPayment,
    updatePayment,
    deletePayment,
    bulkDeletePayments,
    completePayment,
    cancelPayment,
    getRevenueReport,
    getRevenueByMethod,
    getPaymentsByOrder,
    getPaymentsByCustomer,
    formatPaymentStatus,
    formatPaymentMethod,
    formatPaymentType
};

export default PaymentAPI;

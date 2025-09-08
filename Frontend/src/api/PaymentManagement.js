// import customizeAxios from "./customize-axios";

// // ===== PAYMENT MANAGEMENT API =====

// // Base API instance
// const api = customizeAxios;

// // Helper function to create standardized response
// const createResponse = (success, data, message = '') => {
//     return {
//         success,
//         data,
//         message
//     };
// };

// // Helper function to extract error message
// const getErrorMessage = (error) => {
//     if (error.response?.data?.message) {
//         return error.response.data.message;
//     }
//     if (error.response?.data?.error) {
//         return error.response.data.error;
//     }
//     if (error.message) {
//         return error.message;
//     }
//     return 'Có lỗi xảy ra khi gọi API';
// };

// /**
//  * Get all payments with filtering and pagination
//  * @param {Object} params - Filter parameters
//  * @returns {Promise} Response with payments list
//  */

// const getAllPayments = async (params = {}) => {
//     try {
//         console.log("🔄 [PaymentAPI] Calling getAllPayments with params:", params);

//         const response = await api.get("/payments", {
//             params: {
//                 page: 0,
//                 size: 10
//             }
//         });

//         console.log("✅ [PaymentAPI] getAllPayments response:", response);
//         return createResponse(true, response.data.content, 'Lấy dữ liệu thanh toán thành công');
//     } catch (error) {
//         console.error("❌ [PaymentAPI] getAllPayments error:", error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// /**
//  * Get payment by ID
//  * @param {string|number} id - Payment ID
//  * @returns {Promise} Response with payment details
//  */
// const getPaymentById = async (id) => {
//     try {
//         console.log("🔄 [PaymentAPI] Getting payment by ID:", id);
//         const response = await api.get(`/payments/${id}`);
//         console.log("✅ [PaymentAPI] getPaymentById response:", response);
//         return createResponse(true, response.data, 'Lấy thông tin thanh toán thành công');
//     } catch (error) {
//         console.error("❌ [PaymentAPI] getPaymentById error:", error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// /**
//  * Create a new payment
//  * @param {Object} paymentData - Payment data
//  * @returns {Promise} Response with created payment
//  */
// import customizeAxios from "./customize-axios";

// // ===== PAYMENT MANAGEMENT API =====

// // Base API instance
// const api = customizeAxios;

// // Helper function to create standardized response
// const createResponse = (success, data, message = '') => {
//     return {
//         success,
//         data,
//         message
//     };
// };

// // Helper function to extract error message
// const getErrorMessage = (error) => {
//     if (error.response?.data?.message) {
//         return error.response.data.message;
//     }
//     if (error.response?.data?.error) {
//         return error.response.data.error;
//     }
//     if (error.message) {
//         return error.message;
//     }
//     return 'Có lỗi xảy ra khi gọi API';
// };

// /**
//  * Get all payments with filtering and pagination
//  * @param {Object} params - Filter parameters
//  * @returns {Promise} Response with payments list
//  */
// const getAllPayments = async (params = {}) => {
//     try {
//         console.log("🔄 [PaymentAPI] Calling getAllPayments with params:", params);

//         const response = await api.get("/payments", {
//             params: {
//                 status: params.status || '',
//                 method: params.method || '',
//                 type: params.type || '',
//                 dateFrom: params.dateFrom || '',
//                 dateTo: params.dateTo || '',
//                 page: params.page || 1,
//                 limit: params.limit || 20,
//                 search: params.search || '',
//                 sort: params.sort || 'createdAt:desc'
//             }
//         });

//         console.log("✅ [PaymentAPI] getAllPayments response:", response);
//         return createResponse(true, response.data, 'Lấy dữ liệu thanh toán thành công');
//     } catch (error) {
//         console.error("❌ [PaymentAPI] getAllPayments error:", error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// /**
//  * Get payment by ID
//  * @param {string|number} id - Payment ID
//  * @returns {Promise} Response with payment details
//  */
// const getPaymentById = async (id) => {
//     try {
//         console.log("🔄 [PaymentAPI] Getting payment by ID:", id);
//         const response = await api.get(`/payments/${id}`);
//         console.log("✅ [PaymentAPI] getPaymentById response:", response);
//         return createResponse(true, response.data, 'Lấy thông tin thanh toán thành công');
//     } catch (error) {
//         console.error("❌ [PaymentAPI] getPaymentById error:", error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// /**
//  * Create a new payment
//  * @param {Object} paymentData - Payment data
//  * @returns {Promise} Response with created payment
//  */
// const createPayment = async (paymentData) => {
//     try {
//         console.log("🔄 [PaymentAPI] Creating payment:", paymentData);
//         const response = await api.post('/payments', {
//             orderId: paymentData.orderId,
//             amount: paymentData.amount,
//             method: paymentData.method,
//             customer: paymentData.customer, // { fullName, phone }
//             note: paymentData.note
//         });
//         console.log("✅ [PaymentAPI] createPayment response:", response);
//         return createResponse(true, response.data, 'Tạo thanh toán thành công');
//     } catch (error) {
//         console.error("❌ [PaymentAPI] createPayment error:", error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// /**
//  * Update a payment
//  * @param {string|number} id - Payment ID
//  * @param {Object} paymentData - Updated payment data
//  * @returns {Promise} Response with updated payment
//  */
// const updatePayment = async (id, paymentData) => {
//     try {
//         console.log("🔄 [PaymentAPI] Updating payment:", id, paymentData);
//         const response = await api.put(`/payments/${id}`, paymentData);
//         console.log("✅ [PaymentAPI] updatePayment response:", response);
//         return createResponse(true, response.data, 'Cập nhật thanh toán thành công');
//     } catch (error) {
//         console.error("❌ [PaymentAPI] updatePayment error:", error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// /**
//  * Delete a payment
//  * @param {string|number} id - Payment ID
//  * @returns {Promise} Response with deletion result
//  */
// const deletePayment = async (id) => {
//     try {
//         console.log("🔄 [PaymentAPI] Deleting payment:", id);
//         const response = await api.delete(`/payments/${id}`);
//         console.log("✅ [PaymentAPI] deletePayment response:", response);
//         return createResponse(true, response.data, 'Xóa thanh toán thành công');
//     } catch (error) {
//         console.error("❌ [PaymentAPI] deletePayment error:", error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// /**
//  * Bulk delete payments
//  * @param {Array} ids - Array of payment IDs
//  * @returns {Promise} Response with deletion result
//  */
// const bulkDeletePayments = async (ids) => {
//     try {
//         console.log("🔄 [PaymentAPI] Bulk deleting payments:", ids);
//         const response = await api.delete('/payments/bulk', {
//             data: { ids }
//         });
//         console.log("✅ [PaymentAPI] bulkDeletePayments response:", response);
//         return createResponse(true, response.data, 'Xóa thanh toán thành công');
//     } catch (error) {
//         console.error("❌ [PaymentAPI] bulkDeletePayments error:", error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// /**
//  * Complete a payment
//  * @param {string|number} id - Payment ID
//  * @returns {Promise} Response with updated payment
//  */
// const completePayment = async (id) => {
//     try {
//         console.log("🔄 [PaymentAPI] Completing payment:", id);
//         const response = await api.patch(`/payments/${id}/complete`);
//         console.log("✅ [PaymentAPI] completePayment response:", response);
//         return createResponse(true, response.data, 'Hoàn thành thanh toán thành công');
//     } catch (error) {
//         console.error("❌ [PaymentAPI] completePayment error:", error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// /**
//  * Cancel a payment
//  * @param {string|number} id - Payment ID
//  * @returns {Promise} Response with updated payment
//  */
// const cancelPayment = async (id) => {
//     try {
//         console.log("🔄 [PaymentAPI] Canceling payment:", id);
//         const response = await api.patch(`/payments/${id}/cancel`);
//         console.log("✅ [PaymentAPI] cancelPayment response:", response);
//         return createResponse(true, response.data, 'Hủy thanh toán thành công');
//     } catch (error) {
//         console.error("❌ [PaymentAPI] cancelPayment error:", error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// /**
//  * Get revenue report
//  * @param {Object} params - Report parameters
//  * @returns {Promise} Response with revenue data
//  */
// const getRevenueReport = async (params = {}) => {
//     try {
//         console.log("🔄 [PaymentAPI] Getting revenue report:", params);
//         const response = await api.get("/payments/reports/revenue", {
//             params: {
//                 period: params.period || 'monthly',
//                 dateFrom: params.dateFrom || '',
//                 dateTo: params.dateTo || ''
//             }
//         });
//         console.log("✅ [PaymentAPI] getRevenueReport response:", response);
//         return createResponse(true, response.data, 'Lấy báo cáo doanh thu thành công');
//     } catch (error) {
//         console.error("❌ [PaymentAPI] getRevenueReport error:", error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// /**
//  * Get revenue by payment method
//  * @param {Object} params - Report parameters
//  * @returns {Promise} Response with revenue by method data
//  */
// const getRevenueByMethod = async (params = {}) => {
//     try {
//         console.log("🔄 [PaymentAPI] Getting revenue by method:", params);
//         const response = await api.get("/payments/reports/revenue/method", {
//             params: {
//                 dateFrom: params.dateFrom || '',
//                 dateTo: params.dateTo || ''
//             }
//         });
//         console.log("✅ [PaymentAPI] getRevenueByMethod response:", response);
//         return createResponse(true, response.data, 'Lấy báo cáo doanh thu theo phương thức thành công');
//     } catch (error) {
//         console.error("❌ [PaymentAPI] getRevenueByMethod error:", error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// /**
//  * Get payments by order ID
//  * @param {string|number} orderId - Order ID
//  * @returns {Promise} Response with order payments
//  */
// const getPaymentsByOrder = async (orderId) => {
//     try {
//         console.log("🔄 [PaymentAPI] Getting payments by order:", orderId);
//         const response = await api.get(`/payments/order/${orderId}`);
//         console.log("✅ [PaymentAPI] getPaymentsByOrder response:", response);
//         return createResponse(true, response.data, 'Lấy thanh toán theo đơn hàng thành công');
//     } catch (error) {
//         console.error("❌ [PaymentAPI] getPaymentsByOrder error:", error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// /**
//  * Get payments by customer ID
//  * @param {string|number} customerId - Customer ID
//  * @returns {Promise} Response with customer payments
//  */
// const getPaymentsByCustomer = async (customerId) => {
//     try {
//         console.log("🔄 [PaymentAPI] Getting payments by customer:", customerId);
//         const response = await api.get(`/payments/customer/${customerId}`);
//         console.log("✅ [PaymentAPI] getPaymentsByCustomer response:", response);
//         return createResponse(true, response.data, 'Lấy thanh toán theo khách hàng thành công');
//     } catch (error) {
//         console.error("❌ [PaymentAPI] getPaymentsByCustomer error:", error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// // Helper functions for UI formatting
// const formatPaymentStatus = (status) => {
//     const statusMap = {
//         'COMPLETED': 'Hoàn thành',
//         'PENDING': 'Đang xử lý',
//         'FAILED': 'Thất bại',
//         'REVIEW': 'Chờ xác nhận',
//         'CANCELED': 'Đã hủy'
//     };
//     return statusMap[status] || status;
// };

// const formatPaymentMethod = (method) => {
//     const methodMap = {
//         'CASH': 'Tiền mặt',
//         'CARD': 'Thẻ tín dụng',
//         'MOMO': 'Ví MoMo',
//         'BANK_TRANSFER': 'Chuyển khoản ngân hàng',
//         'QR': 'Quét mã QR',
//         'VNPAY': 'VNPay'
//     };
//     return methodMap[method] || method;
// };

// const formatPaymentType = (type) => {
//     const typeMap = {
//         'ORDER': 'Thanh toán đơn hàng',
//         'REFUND': 'Hoàn tiền',
//         'OTHER': 'Khác'
//     };
//     return typeMap[type] || type;
// };

// // Export all functions
// const PaymentAPI = {
//     getAllPayments,
//     getPaymentById,
//     createPayment,
//     updatePayment,
//     deletePayment,
//     bulkDeletePayments,
//     completePayment,
//     cancelPayment,
//     getRevenueReport,
//     getRevenueByMethod,
//     getPaymentsByOrder,
//     getPaymentsByCustomer,
//     formatPaymentStatus,
//     formatPaymentMethod,
//     formatPaymentType
// };

// /**
//  * Update a payment
//  * @param {string|number} id - Payment ID
//  * @param {Object} paymentData - Updated payment data
//  * @returns {Promise} Response with updated payment
//  */
// const updatePayment = async (id, paymentData) => {
//     try {
//         console.log("🔄 [PaymentAPI] Updating payment:", id, paymentData);
//         const response = await api.put(`/payments/${id}`, paymentData);
//         console.log("✅ [PaymentAPI] updatePayment response:", response);
//         return createResponse(true, response.data, 'Cập nhật thanh toán thành công');
//     } catch (error) {
//         console.error("❌ [PaymentAPI] updatePayment error:", error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// /**
//  * Delete a payment
//  * @param {string|number} id - Payment ID
//  * @returns {Promise} Response with deletion result
//  */
// const deletePayment = async (id) => {
//     try {
//         console.log("🔄 [PaymentAPI] Deleting payment:", id);
//         const response = await api.delete(`/payments/${id}`);
//         console.log("✅ [PaymentAPI] deletePayment response:", response);
//         return createResponse(true, response.data, 'Xóa thanh toán thành công');
//     } catch (error) {
//         console.error("❌ [PaymentAPI] deletePayment error:", error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// /**
//  * Bulk delete payments
//  * @param {Array} ids - Array of payment IDs
//  * @returns {Promise} Response with deletion result
//  */
// const bulkDeletePayments = async (ids) => {
//     try {
//         console.log("🔄 [PaymentAPI] Bulk deleting payments:", ids);
//         const response = await api.delete('/payments/bulk', {
//             data: { ids }
//         });
//         console.log("✅ [PaymentAPI] bulkDeletePayments response:", response);
//         return createResponse(true, response.data, 'Xóa thanh toán thành công');
//     } catch (error) {
//         console.error("❌ [PaymentAPI] bulkDeletePayments error:", error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// /**
//  * Complete a payment
//  * @param {string|number} id - Payment ID
//  * @returns {Promise} Response with updated payment
//  */
// const completePayment = async (id) => {
//     try {
//         console.log("🔄 [PaymentAPI] Completing payment:", id);
//         const response = await api.patch(`/payments/${id}/complete`);
//         console.log("✅ [PaymentAPI] completePayment response:", response);
//         return createResponse(true, response.data, 'Hoàn thành thanh toán thành công');
//     } catch (error) {
//         console.error("❌ [PaymentAPI] completePayment error:", error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// /**
//  * Cancel a payment
//  * @param {string|number} id - Payment ID
//  * @returns {Promise} Response with updated payment
//  */
// const cancelPayment = async (id) => {
//     try {
//         console.log("🔄 [PaymentAPI] Canceling payment:", id);
//         const response = await api.patch(`/payments/${id}/cancel`);
//         console.log("✅ [PaymentAPI] cancelPayment response:", response);
//         return createResponse(true, response.data, 'Hủy thanh toán thành công');
//     } catch (error) {
//         console.error("❌ [PaymentAPI] cancelPayment error:", error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// // Helper functions for UI formatting
// const formatPaymentStatus = (status) => {
//     const statusMap = {
//         'COMPLETED': 'Hoàn thành',
//         'PENDING': 'Đang xử lý',
//         'FAILED': 'Thất bại',
//         'REVIEW': 'Chờ xác nhận',
//         'CANCELED': 'Đã hủy'
//     };
//     return statusMap[status] || status;
// };

// const formatPaymentMethod = (method) => {
//     const methodMap = {
//         'CASH': 'Tiền mặt',
//         'CARD': 'Thẻ tín dụng',
//         'MOMO': 'Ví MoMo',
//         'BANK_TRANSFER': 'Chuyển khoản ngân hàng'
//     };
//     return methodMap[method] || method;
// };

// // Export all functions
// const PaymentAPI = {
//     getAllPayments,
//     getPaymentById,
//     createPayment,
//     updatePayment,
//     deletePayment,
//     bulkDeletePayments,
//     completePayment,
//     cancelPayment,
//     formatPaymentStatus,
//     formatPaymentMethod
// };

// /**
//  * Get revenue by payment method
//  * @param {Object} params - Report parameters
//  * @param {string} params.dateFrom - Start date
//  * @param {string} params.dateTo - End date
//  * @returns {Promise} Response with revenue by method data
//  */
// const getRevenueByMethod = (params = {}) => {
//     return customizeAxios.get("/payments/reports/revenue/method", {
//         params: {
//             dateFrom: params.dateFrom || '',
//             dateTo: params.dateTo || ''
//         }
//     });
// };

// /**
//  * Get payments by order ID
//  * @param {string|number} orderId - Order ID
//  * @returns {Promise} Response with order payments
//  */
// const getPaymentsByOrder = (orderId) => {
//     return customizeAxios.get(`/payments/order/${orderId}`);
// };

// /**
//  * Get payments by invoice ID
//  * @param {string|number} invoiceId - Invoice ID
//  * @returns {Promise} Response with invoice payments
//  */
// const getPaymentsByInvoice = (invoiceId) => {
//     return customizeAxios.get(`/payments/invoice/${invoiceId}`);
// };

// /**
//  * Get payments by customer ID
//  * @param {string|number} customerId - Customer ID
//  * @returns {Promise} Response with customer payments
//  */
// const getPaymentsByCustomer = (customerId) => {
//     return customizeAxios.get(`/payments/customer/${customerId}`);
// };

// /**
//  * Complete payment for order
//  * @param {string|number} orderId - Order ID
//  * @param {Object} paymentData - Payment completion data
//  * @param {string} paymentData.method - Payment method (CASH, CARD, QR, BANK_TRANSFER)
//  * @param {number} paymentData.amount - Payment amount
//  * @param {string} paymentData.reference - Payment reference/transaction ID
//  * @param {string} paymentData.notes - Payment notes
//  * @returns {Promise} Response with payment completion result
//  */
// const completePayment = (orderId, paymentData) => {
//     return customizeAxios.patch(`/payments/complete/${orderId}`, {
//         method: paymentData.method,
//         amount: paymentData.amount,
//         reference: paymentData.reference || '',
//         notes: paymentData.notes || '',
//         completedAt: new Date().toISOString()
//     });
// };

// /**
//  * Cancel payment for order
//  * @param {string|number} orderId - Order ID
//  * @param {Object} cancelData - Cancellation data
//  * @param {string} cancelData.reason - Cancellation reason
//  * @param {string} cancelData.notes - Additional notes
//  * @returns {Promise} Response with payment cancellation result
//  */
// const cancelPayment = (orderId, cancelData) => {
//     return customizeAxios.patch(`/payments/cancel/${orderId}`, {
//         reason: cancelData.reason,
//         notes: cancelData.notes || '',
//         canceledAt: new Date().toISOString()
//     });
// };

// /**
//  * Create new payment
//  * @param {Object} paymentData - Payment data
//  * @param {string|number} paymentData.orderId - Order ID (optional)
//  * @param {string|number} paymentData.customerId - Customer ID
//  * @param {number} paymentData.amount - Payment amount
//  * @param {string} paymentData.method - Payment method
//  * @param {string} paymentData.type - Payment type (ORDER, REFUND, OTHER)
//  * @param {string} paymentData.description - Payment description
//  * @param {string} paymentData.reference - Payment reference
//  * @returns {Promise} Response with created payment
//  */
// // Create a new payment
// const createPayment = async (paymentData) => {
//     try {
//         const response = await api.post('/api/payments', {
//             orderId: paymentData.orderId,
//             amount: paymentData.amount,
//             method: paymentData.method,
//             customer: paymentData.customer, // { fullName, phone }
//             note: paymentData.note
//         });
//         return createResponse(true, response.data, 'Tạo thanh toán thành công');
//     } catch (error) {
//         console.error('Create payment error:', error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// /**
//  * Create Momo IPN (Instant Payment Notification)
//  * @param {Object} ipnData - IPN data from Momo
//  * @param {string} ipnData.partnerCode - Partner code
//  * @param {string} ipnData.orderId - Order ID
//  * @param {string} ipnData.requestId - Request ID
//  * @param {number} ipnData.amount - Payment amount
//  * @param {string} ipnData.orderInfo - Order information
//  * @param {string} ipnData.orderType - Order type
//  * @param {string} ipnData.transId - Transaction ID
//  * @param {number} ipnData.resultCode - Result code
//  * @param {string} ipnData.message - Result message
//  * @param {string} ipnData.payType - Pay type
//  * @param {number} ipnData.responseTime - Response time
//  * @param {string} ipnData.extraData - Extra data
//  * @param {string} ipnData.signature - Signature
//  * @returns {Promise} Response with IPN processing result
//  */
// const createMomoIPN = (ipnData) => {
//     return customizeAxios.post("/payments/momo/ipn", ipnData);
// };

// /**
//  * Create MoMo payment and get QR code URL
//  * @param {Object} paymentData - Payment data
//  * @param {string} paymentData.orderId - Order ID
//  * @param {number} paymentData.amount - Payment amount
//  * @param {Object} paymentData.customer - Customer info { fullName, phone }
//  * @param {string} paymentData.orderInfo - Order description
//  * @returns {Promise} Response with MoMo payment info including qrCodeUrl
//  */
// const createMomoPayment = async (paymentData) => {
//     try {
//         console.log("🔄 [PaymentAPI] Creating MoMo payment:", paymentData);

//         const response = await api.post('/api/payments', {
//             orderId: paymentData.orderId,
//             amount: paymentData.amount,
//             method: 'MOMO',
//             customer: paymentData.customer,
//             note: paymentData.orderInfo || `Thanh toán đơn hàng ${paymentData.orderId}`
//         });

//         console.log("✅ [PaymentAPI] MoMo payment created:", response.data);

//         // Response should contain urlQRMomo
//         return createResponse(true, {
//             paymentId: response.data.id,
//             qrCodeUrl: response.data.urlQRMomo,
//             orderId: response.data.orderId,
//             amount: response.data.amount,
//             status: response.data.status,
//             momo: response.data.momo
//         }, 'Tạo thanh toán MoMo thành công');

//     } catch (error) {
//         console.error("❌ [PaymentAPI] createMomoPayment error:", error);
//         return createResponse(false, null, getErrorMessage(error));
//     }
// };

// // ===== PAYMENT STATISTICS & ANALYTICS =====

// /**
//  * Get payment statistics
//  * @param {Object} params - Parameters
//  * @param {string} params.period - Period (today, week, month, year)
//  * @returns {Promise} Response with payment statistics
//  */
// const getPaymentStatistics = (params = {}) => {
//     return customizeAxios.get("/payments/statistics", {
//         params: {
//             period: params.period || 'month'
//         }
//     });
// };

// /**
//  * Get payment trends
//  * @param {Object} params - Parameters
//  * @param {string} params.period - Period (daily, weekly, monthly)
//  * @param {number} params.duration - Duration in days/weeks/months
//  * @returns {Promise} Response with payment trends
//  */
// const getPaymentTrends = (params = {}) => {
//     return customizeAxios.get("/payments/trends", {
//         params: {
//             period: params.period || 'daily',
//             duration: params.duration || 30
//         }
//     });
// };

// // ===== HELPER FUNCTIONS =====

// /**
//  * Format payment status to Vietnamese
//  * @param {string} status - Payment status
//  * @returns {string} Vietnamese status
//  */
// const formatPaymentStatus = (status) => {
//     const statusMap = {
//         'COMPLETED': 'Hoàn thành',
//         'PENDING': 'Đang xử lý',
//         'FAILED': 'Thất bại',
//         'REVIEW': 'Chờ xác nhận',
//         'CANCELED': 'Đã hủy'
//     };
//     return statusMap[status] || status;
// };

// /**
//  * Format payment method to Vietnamese
//  * @param {string} method - Payment method
//  * @returns {string} Vietnamese method
//  */
// const formatPaymentMethod = (method) => {
//     const methodMap = {
//         'CASH': 'Tiền mặt',
//         'CARD': 'Thẻ tín dụng',
//         'QR': 'Quét mã QR',
//         'BANK_TRANSFER': 'Chuyển khoản ngân hàng',
//         'MOMO': 'Ví MoMo',
//         'VNPAY': 'VNPay'
//     };
//     return methodMap[method] || method;
// };

// /**
//  * Format payment type to Vietnamese
//  * @param {string} type - Payment type
//  * @returns {string} Vietnamese type
//  */
// const formatPaymentType = (type) => {
//     const typeMap = {
//         'ORDER': 'Thanh toán đơn hàng',
//         'REFUND': 'Hoàn tiền',
//         'OTHER': 'Khác'
//     };
//     return typeMap[type] || type;
// };

// /**
//  * Get payment status color class
//  * @param {string} status - Payment status
//  * @returns {string} CSS class
//  */
// const getPaymentStatusClass = (status) => {
//     const classMap = {
//         'COMPLETED': 'badge badge--success',
//         'PENDING': 'badge badge--warning',
//         'FAILED': 'badge badge--danger',
//         'REVIEW': 'badge badge--secondary',
//         'CANCELED': 'badge badge--neutral'
//     };
//     return classMap[status] || 'badge';
// };

// /**
//  * Get payment method color class
//  * @param {string} method - Payment method
//  * @returns {string} CSS class
//  */
// const getPaymentMethodClass = (method) => {
//     const classMap = {
//         'CASH': 'chip chip--green',
//         'CARD': 'chip chip--blue',
//         'QR': 'chip chip--purple',
//         'BANK_TRANSFER': 'chip chip--teal',
//         'MOMO': 'chip chip--pink',
//         'VNPAY': 'chip chip--orange'
//     };
//     return classMap[method] || 'chip';
// };

// // Export all functions
// export {
//     // Main API functions
//     getAllPayments,
//     getPaymentById,
//     getRevenueReport,
//     getRevenueByMethod,
//     getPaymentsByOrder,
//     getPaymentsByInvoice,
//     getPaymentsByCustomer,
//     completePayment,
//     cancelPayment,
//     createPayment,
//     createMomoPayment,
//     createMomoIPN,

//     // Statistics
//     getPaymentStatistics,
//     getPaymentTrends,

//     // Helper functions
//     formatPaymentStatus,
//     formatPaymentMethod,
//     formatPaymentType,
//     getPaymentStatusClass,
//     getPaymentMethodClass
// };

// export default {
//     getAllPayments,
//     getPaymentById,
//     getRevenueReport,
//     getRevenueByMethod,
//     getPaymentsByOrder,
//     getPaymentsByInvoice,
//     getPaymentsByCustomer,
//     completePayment,
//     cancelPayment,
//     createPayment,
//     createMomoPayment,
//     createMomoIPN,
//     getPaymentStatistics,
//     getPaymentTrends,
//     formatPaymentStatus,
//     formatPaymentMethod,
//     formatPaymentType,
//     getPaymentStatusClass,
//     getPaymentMethodClass
// };

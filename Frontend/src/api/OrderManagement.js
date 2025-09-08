import api from "./customize-axios";

/**
 * API để quản lý đơn hàng Sales Order (Sales Orders)
 * Chức năng cốt lõi cho nhân viên Sale
 */

const SALES_ORDER_PREFIX = "/api/sales-orders";

// ===== UTILITY FUNCTIONS =====
function mapOrderToUI(raw) {
    return {
        // Basic order info from Payment Response
        id: raw.id,
        orderCode: raw.orderId || raw.code || `ORD${String(raw.id).padStart(6, '0')}`,
        orderId: raw.orderId || "",

        // Customer info từ payment response
        customerId: raw.customer?.id || raw.customerId,
        customerName: raw.customer?.fullName || raw.customerName || "",
        customerPhone: raw.customer?.phone || raw.customerPhone || "",

        // User/Sales person info từ createdBy
        userId: raw.createdBy?.id || raw.userId,
        userName: raw.createdBy?.fullName || raw.userName || "",
        salesPersonId: raw.createdBy?.id || raw.userId, // Alias for backward compatibility
        salesPersonName: raw.createdBy?.fullName || raw.userName || "",

        // Payment status and method
        status: raw.status || "PENDING",
        paymentMethod: raw.method || "CASH",
        paymentStatus: raw.status || "PENDING",

        // Financial info from Payment Response
        amount: Number(raw.amount) || 0,
        subtotal: Number(raw.subtotal) || Number(raw.amount) || 0,
        taxAmount: Number(raw.taxAmount) || 0,
        tax: Number(raw.taxAmount) || 0, // Alias for backward compatibility
        discount: Number(raw.discount) || 0,
        total: Number(raw.total) || Number(raw.amount) || 0,
        totalAmount: Number(raw.total) || Number(raw.amount) || 0, // Alias for backward compatibility

        // Notes
        notes: raw.notes || "",
        note: raw.notes || "", // Alias for backward compatibility

        // Order items from SalesOrderItemResponse
        items: Array.isArray(raw.items) ? raw.items.map(item => ({
            id: item.id,
            productId: item.productId,
            productName: item.productName || "",
            sku: item.sku || "",
            quantity: Number(item.quantity) || 1,
            unitPrice: Number(item.unitPrice) || Number(item.price) || 0,
            totalPrice: Number(item.totalPrice) || (Number(item.quantity) * Number(item.unitPrice)),
            // Additional item fields that might be in SalesOrderItemResponse
            productDescription: item.productDescription || "",
            category: item.category || ""
        })) : [],

        // Dates
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
        paidAt: raw.paidAt,
        confirmedAt: raw.confirmedAt,

        // Additional fields for backward compatibility
        customerEmail: raw.customerEmail || "",
        deliveryAddress: raw.deliveryAddress || raw.address || "",

        // Payment QR URLs from backend payment response
        urlQRMomo: raw.urlQRMomo || "",
        qrCodeUrl: raw.momo?.qrCodeUrl || raw.urlQRMomo || "",

        // MoMo payment details
        momo: raw.momo ? {
            partnerCode: raw.momo.partnerCode || "",
            orderId: raw.momo.orderId || "",
            requestId: raw.momo.requestId || "",
            resultCode: raw.momo.resultCode || 0,
            message: raw.momo.message || "",
            payUrl: raw.momo.payUrl || "",
            deeplink: raw.momo.deeplink || "",
            qrCodeUrl: raw.momo.qrCodeUrl || "",
            responseTime: raw.momo.responseTime || 0,
            signature: raw.momo.signature || ""
        } : null
    };
}

/**
 * Validate order data theo format SalesOrderRequest
 * @param {Object} orderData - Dữ liệu order cần validate
 * @throws {Error} Nếu dữ liệu không hợp lệ
 */
function validateOrderData(orderData) {
    const errors = [];

    // Validate customerId (required)
    if (!orderData.customerId) {
        errors.push("Customer ID is required");
    }

    // Validate items (required)
    if (!Array.isArray(orderData.items) || orderData.items.length === 0) {
        errors.push("Items are required");
    } else {
        orderData.items.forEach((item, index) => {
            // Validate skuId (required)
            if (!item.skuId && !item.productId) {
                errors.push(`Item ${index + 1}: SKU ID is required`);
            }

            // Validate quantity (required, min 1)
            if (!item.quantity || !Number.isInteger(Number(item.quantity)) || Number(item.quantity) < 1) {
                errors.push(`Item ${index + 1}: Quantity must be at least 1`);
            }

            // Validate imeis (optional, but if provided must be array)
            if (item.imeis && !Array.isArray(item.imeis) && typeof item.imeis !== 'string') {
                errors.push(`Item ${index + 1}: IMEIs must be an array or string`);
            }
        });
    }

    // Validate discount (optional, but if provided must be number)
    if (orderData.discount && (isNaN(Number(orderData.discount)) || Number(orderData.discount) < 0)) {
        errors.push("Discount must be a positive number");
    }

    // Validate paymentMethod (optional)
    if (orderData.paymentMethod) {
        if (!VALID_PAYMENT_METHODS.includes(orderData.paymentMethod)) {
            errors.push(`Payment method must be one of: ${VALID_PAYMENT_METHODS.join(', ')}`);
        }
    }

    if (errors.length > 0) {
        throw new Error(`Validation errors: ${errors.join('; ')}`);
    }
}

/**
 * Transform UI order data sang format SalesOrderRequest
 * @param {Object} orderData - Dữ liệu từ UI
 * @returns {Object} Dữ liệu đã transform theo format API
 */
function transformToApiFormat(orderData) {
    return {
        customerId: Number(orderData.customerId),
        notes: orderData.notes || orderData.note || "",
        discount: orderData.discount ? Number(orderData.discount) : 0,
        paymentMethod: orderData.paymentMethod || null,
        items: orderData.items.map(item => ({
            skuId: Number(item.skuId || item.productId),
            quantity: Number(item.quantity),
            imeis: Array.isArray(item.imeis) ? item.imeis :
                (item.imeis ? [item.imeis] : [])
        }))
    };
}

// ===== API FUNCTIONS =====

// DELETE /api/sales-orders/{id} - Delete sales order by ID
export async function deleteSalesOrder(orderId) {
    try {
        const response = await api.delete(`${SALES_ORDER_PREFIX}/${orderId}`);
        return response?.data || response;
    } catch (error) {
        console.error("Error deleting sales order:", error);
        throw error;
    }
}

// GET /api/sales-orders/{id} - Get sales order by ID
export async function getSalesOrder(orderId) {
    try {
        const response = await api.get(`${SALES_ORDER_PREFIX}/${orderId}`);
        const data = response?.data || response;
        return mapOrderToUI(data);
    } catch (error) {
        console.error("Error fetching sales order:", error);
        throw error;
    }
}

// GET /api/sales-orders - Get all sales orders with pagination
export async function getAllSalesOrders({ page = 1, size = 10 } = {}) {
    try {
        const params = {
            page: page - 1, // Backend thường 0-indexed
            size
        };

        const response = await api.get(SALES_ORDER_PREFIX, { params });

        // Xử lý response data
        const data = response?.data || response;
        const content = data.content || data.items || (Array.isArray(data) ? data : []);

        return {
            content: content.map(mapOrderToUI),
            totalElements: data.totalElements || content.length,
            totalPages: data.totalPages || Math.ceil(content.length / size),
            currentPage: (data.number || 0) + 1 // Convert back to 1-indexed
        };
    } catch (error) {
        console.error("Error fetching sales orders:", error);
        throw error;
    }
}

// GET /api/sales-orders - Get all sales orders with pagination
export async function getMyOrders({ page = 1, size = 10 } = {}) {
    try {
        const params = {
            page: page - 1, // Backend thường 0-indexed
            size
        };

        const response = await api.get(`${SALES_ORDER_PREFIX}/allMyOrder`, { params });

        // Xử lý response data
        const data = response?.data || response;
        const content = data.content || data.items || (Array.isArray(data) ? data : []);

        return {
            content: content.map(mapOrderToUI),
            totalElements: data.totalElements || content.length,
            totalPages: data.totalPages || Math.ceil(content.length / size),
            currentPage: (data.number || 0) + 1 // Convert back to 1-indexed
        };
    } catch (error) {
        console.error("Error fetching sales orders:", error);
        throw error;
    }
}

// GET /api/sales-orders/status/{status} - Get orders by status
export async function getSalesOrdersByStatus(status, { page = 1, size = 10, ...filters } = {}) {
    try {
        const params = {
            page: page - 1,
            size,
            ...filters
        };

        const response = await api.get(`${SALES_ORDER_PREFIX}/status/${status}`, { params });
        const data = response?.data || response;
        const content = data.content || data.items || (Array.isArray(data) ? data : []);

        return {
            content: content.map(mapOrderToUI),
            totalElements: data.totalElements || content.length,
            totalPages: data.totalPages || Math.ceil(content.length / size),
            currentPage: (data.number || 0) + 1
        };
    } catch (error) {
        console.error("Error fetching sales orders by status:", error);
        throw error;
    }
}

// GET /api/sales-orders/statistics - Get order statistics
export async function getSalesOrderStatistics() {
    try {
        const response = await api.get(`${SALES_ORDER_PREFIX}/statistics`);
        return response?.data || response;
    } catch (error) {
        console.error("Error fetching sales order statistics:", error);
        throw error;
    }
}

// GET /api/sales-orders/sales-total - Get total sales
export async function getSalesTotalAmount() {
    try {
        const response = await api.get(`${SALES_ORDER_PREFIX}/sales-total`);
        return response?.data || response;
    } catch (error) {
        console.error("Error fetching sales total:", error);
        throw error;
    }
}

// GET /api/sales-orders/reports/sales-performance - Get sales performance by user
export async function getSalesPerformanceReport({ userId, startDate, endDate, ...filters } = {}) {
    try {
        const params = {
            userId,
            startDate,
            endDate,
            ...filters
        };

        const response = await api.get(`${SALES_ORDER_PREFIX}/reports/sales-performance`, { params });
        return response?.data || response;
    } catch (error) {
        console.error("Error fetching sales performance report:", error);
        throw error;
    }
}

// GET /api/sales-orders/reports/daily-sales - Get daily sales report
export async function getDailySalesReport({ startDate, endDate, ...filters } = {}) {
    try {
        const params = {
            startDate,
            endDate,
            ...filters
        };

        const response = await api.get(`${SALES_ORDER_PREFIX}/reports/daily-sales`, { params });
        return response?.data || response;
    } catch (error) {
        console.error("Error fetching daily sales report:", error);
        throw error;
    }
}

// GET /api/sales-orders/date-range - Get orders by date range
export async function getSalesOrdersByDateRange(startDate, endDate, { page = 1, size = 10, ...filters } = {}) {
    try {
        const params = {
            startDate,
            endDate,
            page: page - 1,
            size,
            ...filters
        };

        const response = await api.get(`${SALES_ORDER_PREFIX}/date-range`, { params });
        const data = response?.data || response;
        const content = data.content || data.items || (Array.isArray(data) ? data : []);

        return {
            content: content.map(mapOrderToUI),
            totalElements: data.totalElements || content.length,
            totalPages: data.totalPages || Math.ceil(content.length / size),
            currentPage: (data.number || 0) + 1
        };
    } catch (error) {
        console.error("Error fetching sales orders by date range:", error);
        throw error;
    }
}

// GET /api/sales-orders/customer/{customerId} - Get orders by customer
export async function getSalesOrdersByCustomer(customerId) {
    try {

        const response = await api.get(`${SALES_ORDER_PREFIX}/customer/${customerId}`);
        return response?.data || response;
    } catch (error) {
        console.error("Error fetching sales orders by customer:", error);
        throw error;
    }
}

// POST /api/sales-orders - Create new sales order
export async function createSalesOrder(orderData) {
    try {
        console.log("🔄 [OrderAPI] Creating sales order with data:", orderData);

        // Validate dữ liệu theo format SalesOrderRequest
        validateOrderData(orderData);

        // Transform dữ liệu sang format API yêu cầu
        const payload = transformToApiFormat(orderData);

        console.log("📤 [OrderAPI] Sending payload to API:", payload);
        console.log("📋 [OrderAPI] Payload structure validation:");
        console.log("   - customerId:", typeof payload.customerId, payload.customerId);
        console.log("   - notes:", typeof payload.notes, `"${payload.notes}"`);
        console.log("   - discount:", typeof payload.discount, payload.discount);
        console.log("   - paymentMethod:", payload.paymentMethod);
        console.log("   - items count:", payload.items.length);
        payload.items.forEach((item, index) => {
            console.log(`   - Item ${index + 1}:`, {
                skuId: item.skuId,
                quantity: item.quantity,
                imeis: item.imeis
            });
        });

        const response = await api.post(SALES_ORDER_PREFIX, payload);
        const data = response?.data || response;

        console.log("✅ [OrderAPI] Sales order created successfully:", data);

        // 🧪 Test log để kiểm tra structure dữ liệu trả về từ backend
        console.log("🧪 [Test] Payment Response Structure Check:");
        console.log("   - id:", data.id);
        console.log("   - orderId:", data.orderId);
        console.log("   - method:", data.method);
        console.log("   - status:", data.status);
        console.log("   - amount:", data.amount);
        console.log("   - urlQRMomo:", data.urlQRMomo);
        console.log("   - paidAt:", data.paidAt);
        console.log("   - customer:", data.customer);
        console.log("   - createdBy:", data.createdBy);
        console.log("   - momo object:", data.momo);
        if (data.momo) {
            console.log("   - momo.qrCodeUrl:", data.momo.qrCodeUrl);
            console.log("   - momo.payUrl:", data.momo.payUrl);
            console.log("   - momo.deeplink:", data.momo.deeplink);
            console.log("   - momo.partnerCode:", data.momo.partnerCode);
            console.log("   - momo.resultCode:", data.momo.resultCode);
        }

        return mapOrderToUI(data);

    } catch (error) {
        console.error("❌ [OrderAPI] Error creating sales order:", error);
        console.error("❌ [OrderAPI] Error details:", {
            message: error.message,
            status: error.response?.status,
            statusText: error.response?.statusText,
            data: error.response?.data,
            validationErrors: error.response?.data?.errors || error.response?.data?.message
        });
        throw error;
    }
}

// PUT /api/sales-orders/{id} - Update sales order
export async function updateSalesOrder(orderId, orderData) {
    try {
        const response = await api.put(`${SALES_ORDER_PREFIX}/${orderId}`, orderData);
        const data = response?.data || response;
        return mapOrderToUI(data);
    } catch (error) {
        console.error("Error updating sales order:", error);
        throw error;
    }
}

// PUT /api/sales-orders/{id}/pay - Mark order as paid
export async function markSalesOrderAsPaid(orderId, paymentData = {}) {
    try {
        const response = await api.put(`${SALES_ORDER_PREFIX}/${orderId}/pay`, paymentData);
        const data = response?.data || response;
        return mapOrderToUI(data);
    } catch (error) {
        console.error("Error marking sales order as paid:", error);
        throw error;
    }
}

// PUT /api/sales-orders/{id}/confirm - Confirm sales order
export async function confirmSalesOrder(orderId) {
    try {
        const response = await api.put(`${SALES_ORDER_PREFIX}/${orderId}/confirm`);
        const data = response?.data || response;
        return mapOrderToUI(data);
    } catch (error) {
        console.error("Error confirming sales order:", error);
        throw error;
    }
}

// PUT /api/sales-orders/{id}/cancel - Cancel sales order
export async function cancelSalesOrder(orderId, reason = "") {
    try {
        const payload = { reason };
        const response = await api.put(`${SALES_ORDER_PREFIX}/${orderId}/cancel`, payload);
        const data = response?.data || response;
        return mapOrderToUI(data);
    } catch (error) {
        console.error("Error canceling sales order:", error);
        throw error;
    }
}

// ===== BACKWARD COMPATIBILITY ALIASES =====
// Maintain compatibility with existing code that uses old function names
export const listOrders = getAllSalesOrders;
export const getOrder = getSalesOrder;
export const createOrder = createSalesOrder;
export const updateOrder = updateSalesOrder;
export const confirmOrder = confirmSalesOrder;
export const cancelOrder = cancelSalesOrder;
export const getOrderStats = getSalesOrderStatistics;

// Export constants
export const ORDER_STATUS = {
    PENDING: "PENDING",
    CONFIRMED: "CONFIRMED",
    PROCESSING: "PROCESSING",
    SHIPPED: "SHIPPED",
    DELIVERED: "DELIVERED",
    CANCELLED: "CANCELLED"
};

export const PAYMENT_STATUS = {
    UNPAID: "UNPAID",
    PAID: "PAID",
    REFUNDED: "REFUNDED"
};

export const PAYMENT_METHOD = {
    CASH: "CASH",
    CARD: "CARD",
    TRANSFER: "TRANSFER"
};

export const VALID_PAYMENT_METHODS = Object.values(PAYMENT_METHOD);

// Export all functions as default for easy import
/**
 * Tạo dữ liệu order mẫu đúng format để test
 * @param {Object} overrides - Dữ liệu ghi đè
 * @returns {Object} Order data đúng format
 */
export function createSampleOrderData(overrides = {}) {
    return {
        customerId: 1,
        notes: "Đơn hàng test",
        discount: 0,
        paymentMethod: "CASH",
        items: [
            {
                skuId: 1,
                quantity: 1,
                imeis: []
            }
        ],
        ...overrides
    };
}

/**
 * Test function để validate order data format
 * @param {Object} orderData - Dữ liệu cần test
 * @returns {Object} Kết quả validation
 */
export function testOrderDataFormat(orderData) {
    try {
        validateOrderData(orderData);
        const apiFormat = transformToApiFormat(orderData);

        return {
            isValid: true,
            apiFormat,
            message: "Order data is valid"
        };
    } catch (error) {
        return {
            isValid: false,
            error: error.message,
            message: "Order data validation failed"
        };
    }
}

export default {
    // New Sales Order API functions
    deleteSalesOrder,
    getSalesOrder,
    getAllSalesOrders,
    getSalesOrdersByStatus,
    getSalesOrderStatistics,
    getSalesTotalAmount,
    getSalesPerformanceReport,
    getDailySalesReport,
    getSalesOrdersByDateRange,
    getSalesOrdersByCustomer,
    createSalesOrder,
    updateSalesOrder,
    markSalesOrderAsPaid,
    confirmSalesOrder,
    cancelSalesOrder,

    // Backward compatibility aliases
    listOrders,
    getOrder,
    createOrder,
    updateOrder,
    confirmOrder,
    cancelOrder,
    getOrderStats,

    // Constants
    ORDER_STATUS,
    PAYMENT_STATUS
};

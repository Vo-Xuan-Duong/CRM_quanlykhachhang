import api from "./customize-axios";
import { getSalesOrdersByCustomer } from "./OrderManagement";
import { getAllRepairTickets } from "./repairtickets";

/**
 * API để lấy lịch sử khách hàng (đơn hàng và sửa chữa)
 */

/**
 * Lấy lịch sử mua hàng của khách hàng
 * @param {number} customerId - ID khách hàng
 * @param {Object} options - Tùy chọn phân trang và lọc
 * @returns {Promise} Response với danh sách đơn hàng
 */
export async function getCustomerPurchaseHistory(customerId, options = {}) {
    try {
        console.log("🔄 [CustomerHistoryAPI] Getting purchase history for customer:", customerId);

        const { page = 1, size = 50, ...filters } = options;

        // Gọi API lấy đơn hàng của khách hàng
        const response = await getSalesOrdersByCustomer(customerId);

        console.log("✅ [CustomerHistoryAPI] Purchase history API response:", response);

        // Transform dữ liệu từ API response
        const purchases = response?.map(order => ({
            id: order.id,
            date: order.createdAt || order.orderDate,
            product: order.items?.map(item => item.productName).join(", ") || "N/A",
            amount: order.total || order.totalAmount || 0,
            orderId: order.orderCode || `ORD-${order.id}`,
            status: mapOrderStatus(order.status),
            customerName: order.customerName,
            items: order.items || [],
            notes: order.notes,
            subtotal: order.subtotal || 0,
            tax: order.taxAmount || 0,
            discount: order.discount || 0,
            totalItems: order.items?.length || 0
        })) || [];

        console.log("📊 [CustomerHistoryAPI] Transformed purchases data:", purchases);

        return {
            success: true,
            data: purchases,
            pagination: {
                total: response?.data?.totalElements || 0,
                page: response?.data?.number + 1 || page,
                size: response?.data?.size || size,
                totalPages: response?.data?.totalPages || 0
            }
        };

    } catch (error) {
        console.error("❌ [CustomerHistoryAPI] Error getting purchase history:", error);
        console.error("❌ [CustomerHistoryAPI] Error details:", {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data
        });
        throw error;
    }
}

/**
 * Lấy lịch sử sửa chữa của khách hàng
 * @param {number} customerId - ID khách hàng
 * @param {Object} options - Tùy chọn phân trang và lọc
 * @returns {Promise} Response với danh sách phiếu sửa chữa
 */
export async function getCustomerRepairHistory(customerId, options = {}) {
    try {
        console.log("🔄 [CustomerHistoryAPI] Getting repair history for customer:", customerId);

        const { page = 0, size = 50 } = options;

        // Gọi API lấy phiếu sửa chữa và lọc theo customerId
        const response = await getAllRepairTickets(page, size, {
            customerId: customerId
        });

        console.log("✅ [CustomerHistoryAPI] Repair history response:", response);

        // Transform dữ liệu từ API response
        const repairs = response?.data?.content?.map(ticket => ({
            id: ticket.id,
            date: ticket.createdAt || ticket.createdDate,
            device: ticket.deviceModel || ticket.productName || "N/A",
            issue: ticket.issueDescription || ticket.problem || ticket.description,
            cost: ticket.totalCost || ticket.repairCost || 0,
            status: mapRepairStatus(ticket.status),
            repairId: ticket.ticketNumber || `REP-${ticket.id}`,
            customerName: ticket.customerName,
            deviceSerial: ticket.deviceSerial,
            assignedTechnician: ticket.assignedTechnician,
            estimatedCompletionDate: ticket.estimatedCompletionDate,
            actualCompletionDate: ticket.actualCompletionDate
        })) || [];

        return {
            success: true,
            data: repairs,
            pagination: {
                total: response?.data?.totalElements || 0,
                page: response?.data?.number || page,
                size: response?.data?.size || size,
                totalPages: response?.data?.totalPages || 0
            }
        };

    } catch (error) {
        console.error("❌ [CustomerHistoryAPI] Error getting repair history:", error);
        throw error;
    }
}

/**
 * Lấy tổng quan lịch sử khách hàng (mua hàng + sửa chữa)
 * @param {number} customerId - ID khách hàng
 * @returns {Promise} Response với tổng quan lịch sử
 */
export async function getCustomerHistorySummary(customerId) {
    try {
        console.log("🔄 [CustomerHistoryAPI] Getting history summary for customer:", customerId);

        // Lấy dữ liệu song song
        const [purchaseResponse, repairResponse] = await Promise.all([
            getCustomerPurchaseHistory(customerId, { size: 1000 }), // Lấy tất cả để tính tổng
            getCustomerRepairHistory(customerId, { size: 1000 })     // Lấy tất cả để tính tổng
        ]);

        const purchases = purchaseResponse.data || [];
        const repairs = repairResponse.data || [];

        // Tính toán thống kê tổng quan
        const summary = {
            totalPurchases: purchases.length,
            totalSpent: purchases.reduce((sum, p) => sum + (p.amount || 0), 0),
            totalRepairs: repairs.length,
            totalRepairCost: repairs.reduce((sum, r) => sum + (r.cost || 0), 0),
            averageOrderValue: purchases.length > 0 ?
                purchases.reduce((sum, p) => sum + (p.amount || 0), 0) / purchases.length : 0,
            lastPurchaseDate: purchases.length > 0 ?
                Math.max(...purchases.map(p => new Date(p.date).getTime())) : null,
            lastRepairDate: repairs.length > 0 ?
                Math.max(...repairs.map(r => new Date(r.date).getTime())) : null
        };

        console.log("✅ [CustomerHistoryAPI] History summary:", summary);

        return {
            success: true,
            data: {
                purchases: purchases.slice(0, 10), // Trả về 10 giao dịch gần nhất
                repairs: repairs.slice(0, 10),     // Trả về 10 sửa chữa gần nhất
                summary
            }
        };

    } catch (error) {
        console.error("❌ [CustomerHistoryAPI] Error getting history summary:", error);
        throw error;
    }
}

/**
 * Map trạng thái đơn hàng từ API sang UI
 */
function mapOrderStatus(status) {
    const statusMap = {
        'PENDING': 'pending',
        'CONFIRMED': 'confirmed',
        'PROCESSING': 'processing',
        'SHIPPED': 'shipped',
        'DELIVERED': 'completed',
        'COMPLETED': 'completed',
        'CANCELLED': 'cancelled',
        'REFUNDED': 'refunded'
    };
    return statusMap[status] || 'pending';
}

/**
 * Map trạng thái sửa chữa từ API sang UI
 */
function mapRepairStatus(status) {
    const statusMap = {
        'PENDING': 'pending',
        'IN_PROGRESS': 'in_progress',
        'COMPLETED': 'completed',
        'CANCELLED': 'cancelled',
        'ON_HOLD': 'on_hold',
        'WAITING_PARTS': 'waiting_parts'
    };
    return statusMap[status] || 'pending';
}

/**
 * Lấy chi tiết đơn hàng cụ thể của khách hàng
 * @param {number} customerId - ID khách hàng
 * @param {number} orderId - ID đơn hàng
 * @returns {Promise} Response với chi tiết đơn hàng
 */
export async function getCustomerOrderDetail(customerId, orderId) {
    try {
        console.log("🔄 [CustomerHistoryAPI] Getting order detail:", { customerId, orderId });

        const response = await api.get(`/api/sales-orders/${orderId}`);

        // Kiểm tra xem đơn hàng có thuộc về khách hàng này không
        if (response.data.customerId !== customerId) {
            throw new Error("Order does not belong to this customer");
        }

        console.log("✅ [CustomerHistoryAPI] Order detail:", response.data);
        return response.data;

    } catch (error) {
        console.error("❌ [CustomerHistoryAPI] Error getting order detail:", error);
        throw error;
    }
}

export default {
    getCustomerPurchaseHistory,
    getCustomerRepairHistory,
    getCustomerHistorySummary,
    getCustomerOrderDetail
};

import customizeAxios from "./customize-axios";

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
 * Create MoMo payment and get QR code URL
 * @param {Object} paymentData - Payment data
 * @param {string} paymentData.orderId - Order ID
 * @param {number} paymentData.amount - Payment amount
 * @param {Object} paymentData.customer - Customer info { fullName, phone }
 * @param {string} paymentData.orderInfo - Order description
 * @returns {Promise} Response with MoMo payment info including qrCodeUrl
 */
export const createMomoPayment = async (paymentData) => {
    try {
        console.log("🔄 [MoMoAPI] Creating MoMo payment:", paymentData);

        const response = await customizeAxios.post('/api/payments', {
            orderId: paymentData.orderId,
            amount: paymentData.amount,
            method: 'MOMO',
            customer: paymentData.customer,
            note: paymentData.orderInfo || `Thanh toán đơn hàng ${paymentData.orderId}`
        });

        console.log("✅ [MoMoAPI] MoMo payment created:", response.data);

        // Map response theo PaymentResponseDTO structure
        const paymentResponse = response.data;

        return createResponse(true, {
            // Basic payment info
            paymentId: paymentResponse.id,
            orderId: paymentResponse.orderId,
            method: paymentResponse.method,
            status: paymentResponse.status,
            amount: paymentResponse.amount,
            paidAt: paymentResponse.paidAt,

            // MoMo specific data
            qrCodeUrl: paymentResponse.urlQRMomo, // URL to MoMo QR
            momo: paymentResponse.momo ? {
                partnerCode: paymentResponse.momo.partnerCode,
                orderId: paymentResponse.momo.orderId,
                requestId: paymentResponse.momo.requestId,
                resultCode: paymentResponse.momo.resultCode,
                message: paymentResponse.momo.message,
                payUrl: paymentResponse.momo.payUrl,
                deeplink: paymentResponse.momo.deeplink,
                qrCodeUrl: paymentResponse.momo.qrCodeUrl, // Direct QR from MoMo
                responseTime: paymentResponse.momo.responseTime,
                signature: paymentResponse.momo.signature
            } : null,

            // Customer & User info
            customer: paymentResponse.customer ? {
                id: paymentResponse.customer.id,
                fullName: paymentResponse.customer.fullName,
                phone: paymentResponse.customer.phone
            } : null,

            createdBy: paymentResponse.createdBy ? {
                id: paymentResponse.createdBy.id,
                fullName: paymentResponse.createdBy.fullName
            } : null

        }, 'Tạo thanh toán MoMo thành công');

    } catch (error) {
        console.error("❌ [MoMoAPI] createMomoPayment error:", error);
        return createResponse(false, null, getErrorMessage(error));
    }
};

/**
 * Get MoMo payment status by order ID
 * @param {string} orderId - Order ID
 * @returns {Promise} Response with payment status
 */
export const getMomoPaymentStatus = async (orderId) => {
    try {
        console.log("🔄 [MoMoAPI] Getting MoMo payment status for order:", orderId);

        const response = await customizeAxios.get(`/api/payments/order/${orderId}`);

        const momoPayment = response.data.find(payment => payment.method === 'MOMO');

        if (!momoPayment) {
            return createResponse(false, null, 'Không tìm thấy thanh toán MoMo cho đơn hàng này');
        }

        return createResponse(true, {
            paymentId: momoPayment.id,
            qrCodeUrl: momoPayment.urlQRMomo,
            status: momoPayment.status,
            amount: momoPayment.amount,
            paidAt: momoPayment.paidAt,
            momo: momoPayment.momo
        }, 'Lấy trạng thái thanh toán thành công');

    } catch (error) {
        console.error("❌ [MoMoAPI] getMomoPaymentStatus error:", error);
        return createResponse(false, null, getErrorMessage(error));
    }
};

export default {
    createMomoPayment,
    getMomoPaymentStatus
};

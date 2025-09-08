import QRCode from 'qrcode';

/**
 * Tạo mã QR từ mã bảo hành
 * @param {string} warrantyCode - Mã bảo hành (VD: BH2024001)
 * @param {Object} options - Tùy chọn cho QR code
 * @returns {Promise<string>} - Data URL của QR code
 */
export async function generateWarrantyQRCode(warrantyCode, options = {}) {
    try {
        const defaultOptions = {
            width: 200,
            height: 200,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            },
            errorCorrectionLevel: 'M',
            ...options
        };

        // Tạo URL tra cứu bảo hành hoặc chỉ mã bảo hành
        const warrantyData = {
            warrantyCode,
            checkUrl: `${window.location.origin}/warranty/check/${warrantyCode}`,
            timestamp: new Date().toISOString()
        };

        // Có thể chọn 1 trong 3 cách:
        // 1. Chỉ mã bảo hành
        const qrData = warrantyCode;

        // 2. URL tra cứu bảo hành
        // const qrData = warrantyData.checkUrl;

        // 3. JSON data đầy đủ
        // const qrData = JSON.stringify(warrantyData);

        const qrCodeDataURL = await QRCode.toDataURL(qrData, defaultOptions);
        return qrCodeDataURL;
    } catch (error) {
        console.error('Error generating QR code:', error);
        // Fallback QR code nếu có lỗi
        return generateFallbackQR(warrantyCode);
    }
}

/**
 * Tạo QR code fallback nếu có lỗi
 * @param {string} warrantyCode 
 * @returns {string} - SVG data URL
 */
function generateFallbackQR(warrantyCode) {
    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
            <rect width="200" height="200" fill="#f3f4f6"/>
            <text x="100" y="90" text-anchor="middle" font-family="Arial" font-size="12" fill="#6b7280">
                QR Code
            </text>
            <text x="100" y="110" text-anchor="middle" font-family="Arial" font-size="10" fill="#9ca3af">
                ${warrantyCode}
            </text>
        </svg>
    `;
    return `data:image/svg+xml;base64,${btoa(svg)}`;
}

/**
 * Tạo QR code với thông tin chi tiết bảo hành
 * @param {Object} warrantyInfo - Thông tin bảo hành đầy đủ
 * @returns {Promise<string>} - Data URL của QR code
 */
export async function generateDetailedWarrantyQR(warrantyInfo) {
    const qrData = JSON.stringify({
        code: warrantyInfo.warrantyCode,
        product: warrantyInfo.productName,
        serial: warrantyInfo.productSerial,
        purchase: warrantyInfo.purchaseDate,
        expiry: warrantyInfo.expiryDate,
        url: `${window.location.origin}/warranty/check/${warrantyInfo.warrantyCode}`
    });

    return generateWarrantyQRCode(qrData, {
        width: 150,
        height: 150
    });
}

/**
 * Tạo QR code cho URL tra cứu bảo hành
 * @param {string} warrantyCode 
 * @returns {Promise<string>}
 */
export async function generateWarrantyCheckURL(warrantyCode) {
    const checkUrl = `${window.location.origin}/warranty/check/${warrantyCode}`;
    return generateWarrantyQRCode(checkUrl);
}

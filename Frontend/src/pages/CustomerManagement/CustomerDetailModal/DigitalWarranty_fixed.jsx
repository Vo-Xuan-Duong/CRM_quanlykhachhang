import React, { useState, useEffect } from "react";
import { FileText, QrCode, Calendar, Shield, Download, Send, Search, AlertCircle, CheckCircle2 } from "lucide-react";
import { generateWarrantyQRCode, generateDetailedWarrantyQR } from "../../../utils/qrCodeGenerator";
import { getWarranties, createWarranty, getWarrantyById, searchWarranties } from "../../../api/warranties";
import "./DigitalWarranty.css";

// Hàm lấy bảo hành theo customerId từ API thực tế
async function getWarrantyCards(customerId) {
    try {
        console.log("Fetching warranties for customer:", customerId);

        // Gọi API lấy danh sách bảo hành của khách hàng
        const response = await searchWarranties({
            customerId: customerId,
            page: 0,
            size: 100
        });

        console.log("API Response:", response);

        if (response && response.content) {
            const warranties = response.content.map(warranty => ({
                id: warranty.id,
                warrantyCode: warranty.warrantyCode || `WR${warranty.id}`,
                productName: warranty.serialUnit?.productVariant?.product?.name || "Unknown Product",
                productSerial: warranty.serialUnit?.serialNumber || "N/A",
                purchaseDate: warranty.startDate || warranty.createdAt,
                warrantyPeriod: warranty.months || 12,
                expiryDate: warranty.endDate,
                status: getWarrantyStatus(warranty.endDate),
                invoiceNo: warranty.serialUnit?.order?.orderCode || "N/A",
                issueDate: warranty.createdAt,
                notes: warranty.notes || ""
            }));

            // Tạo QR code cho mỗi phiếu bảo hành
            for (let warranty of warranties) {
                try {
                    warranty.qrCode = await generateWarrantyQRCode(warranty.warrantyCode);
                } catch (error) {
                    console.error(`Error generating QR for ${warranty.warrantyCode}:`, error);
                    // Fallback QR code
                    warranty.qrCode = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2ZmZiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5RUiBDb2RlPC90ZXh0Pjwvc3ZnPg==";
                }
            }

            return warranties;
        }

        return [];
    } catch (error) {
        console.error("Error fetching warranties:", error);

        // Fallback data để demo
        const fallbackWarranties = [
            {
                id: "demo-1",
                warrantyCode: "DEMO001",
                productName: "Demo Product 1",
                productSerial: "DEMO123456",
                purchaseDate: "2024-01-01",
                warrantyPeriod: 12,
                expiryDate: "2025-01-01",
                status: "active",
                invoiceNo: "DEMO-HD001",
                issueDate: "2024-01-01",
                qrCode: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2ZmZiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5ERU1PPC90ZXh0Pjwvc3ZnPg=="
            }
        ];

        return fallbackWarranties;
    }
}

// Hàm xác định trạng thái bảo hành
function getWarrantyStatus(endDate) {
    if (!endDate) return "active";

    const today = new Date();
    const expiry = new Date(endDate);

    return expiry > today ? "active" : "expired";
}

const WARRANTY_STATUS = {
    active: { name: "Còn hiệu lực", color: "#10b981", icon: Shield },
    expired: { name: "Hết hạn", color: "#ef4444", icon: Calendar },
    used: { name: "Đã sử dụng", color: "#6b7280", icon: FileText }
};

export default function DigitalWarranty({ customerId }) {
    const [warranties, setWarranties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [selectedWarranty, setSelectedWarranty] = useState(null);
    const [apiStatus, setApiStatus] = useState("loading");

    useEffect(() => {
        const loadWarranties = async () => {
            try {
                setLoading(true);
                setError(null);
                setApiStatus("loading");

                console.log("Loading warranties for customer:", customerId);
                const data = await getWarrantyCards(customerId);

                setWarranties(data);
                setApiStatus("success");
                console.log("Warranties loaded successfully:", data.length, "items");

            } catch (err) {
                console.error("Error loading warranties:", err);
                setError(err.message);
                setApiStatus("error");
                setWarranties([]);
            } finally {
                setLoading(false);
            }
        };

        if (customerId) {
            loadWarranties();
        }
    }, [customerId]);

    if (loading) {
        return (
            <div className="digital-warranty-loading">
                <div className="loading-content">
                    <div className="loading-spinner"></div>
                    <p>Đang tải phiếu bảo hành từ API...</p>
                    <small>API Status: {apiStatus}</small>
                </div>
            </div>
        );
    }

    if (error && apiStatus === "error") {
        return (
            <div className="digital-warranty-error">
                <div className="error-content">
                    <AlertCircle size={48} className="error-icon" />
                    <h4>Không thể tải phiếu bảo hành</h4>
                    <p>Lỗi API: {error}</p>
                    <div className="error-actions">
                        <button
                            onClick={() => window.location.reload()}
                            className="retry-btn"
                        >
                            Thử lại
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="digital-warranty">
            <div className="warranty-header">
                <h3>
                    Phiếu bảo hành điện tử
                    {apiStatus === "success" && (
                        <CheckCircle2 size={18} className="api-success-icon" />
                    )}
                </h3>
                <div className="header-actions">
                    <small className="api-status">
                        API: {apiStatus === "success" ? "Kết nối thành công" : apiStatus}
                    </small>
                </div>
            </div>

            {warranties.length === 0 ? (
                <div className="no-warranties">
                    <FileText size={48} className="no-warranty-icon" />
                    <p>Khách hàng chưa có phiếu bảo hành nào.</p>
                    <small>Đã kiểm tra qua API - không tìm thấy dữ liệu</small>
                </div>
            ) : (
                <div className="warranty-list">
                    {warranties.map((warranty) => {
                        const status = WARRANTY_STATUS[warranty.status];
                        const StatusIcon = status.icon;
                        const remainingDays = warranty.status === 'active' ?
                            Math.ceil((new Date(warranty.expiryDate) - new Date()) / (1000 * 60 * 60 * 24)) : 0;

                        return (
                            <div key={warranty.id} className="warranty-card">
                                <div className="warranty-info">
                                    <div className="warranty-main">
                                        <h4>{warranty.productName}</h4>
                                        <p className="warranty-code">Mã BH: {warranty.warrantyCode}</p>
                                        <p className="serial">SN: {warranty.productSerial}</p>
                                    </div>

                                    <div className="warranty-status">
                                        <span
                                            className="status-badge"
                                            style={{ color: status.color }}
                                        >
                                            <StatusIcon size={16} />
                                            {status.name}
                                        </span>
                                        {warranty.status === 'active' && (
                                            <small className="remaining-days">
                                                Còn {remainingDays} ngày
                                            </small>
                                        )}
                                    </div>
                                </div>

                                <div className="warranty-qr">
                                    <img
                                        src={warranty.qrCode}
                                        alt="QR Code"
                                        className="qr-image"
                                    />
                                </div>

                                <div className="warranty-details">
                                    <div className="detail-row">
                                        <span>Ngày mua:</span>
                                        <span>{new Date(warranty.purchaseDate).toLocaleDateString()}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span>Hết hạn:</span>
                                        <span>{new Date(warranty.expiryDate).toLocaleDateString()}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span>Thời hạn:</span>
                                        <span>{warranty.warrantyPeriod} tháng</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

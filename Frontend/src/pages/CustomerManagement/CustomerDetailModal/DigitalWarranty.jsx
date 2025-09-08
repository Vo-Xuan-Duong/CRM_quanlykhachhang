import React, { useState, useEffect } from "react";
import {
    FileText,
    QrCode,
    Calendar,
    Shield,
    Download,
    Send,
    Search,
    AlertCircle,
    CheckCircle2,
} from "lucide-react";
import "./DigitalWarranty.css";
import {
    getWarrantyByCustomerId,
    getWarrantyCards,
    createWarranty,
    generateWarrantyQRCode,
} from "../../../api/warranties";

// Component test QR generation
const TestGeneratedQR = () => {
    const [qr, setQr] = React.useState('');

    React.useEffect(() => {
        const testQR = async () => {
            try {
                const result = await generateWarrantyQRCode('TEST-123');
                setQr(result);
            } catch (error) {
                console.error('Test QR failed:', error);
                setQr('data:image/svg+xml;charset=utf-8,%3Csvg xmlns="http://www.w3.org/2000/svg" width="60" height="60"%3E%3Crect width="60" height="60" fill="red"/%3E%3Ctext x="30" y="30" text-anchor="middle" dominant-baseline="middle" font-size="8" fill="white"%3EERROR%3C/text%3E%3C/svg%3E');
            }
        };
        testQR();
    }, []);

    return qr ? <img src={qr} width="60" height="60" style={{ border: '1px solid #ccc' }} alt="Generated QR" /> : <div style={{ width: '60px', height: '60px', border: '1px solid #ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>Loading...</div>;
};

// ======================= Constants =======================
const WARRANTY_STATUS = {
    active: {
        name: "Còn hiệu lực",
        color: "#10b981",
        icon: Shield,
    },
    expired: {
        name: "Hết hạn",
        color: "#ef4444",
        icon: Calendar,
    },
    used: {
        name: "Đã sử dụng",
        color: "#6b7280",
        icon: FileText,
    },
    // Thêm các status từ backend
    "ACTIVE": {
        name: "Còn hiệu lực",
        color: "#10b981",
        icon: Shield,
    },
    "EXPIRED": {
        name: "Hết hạn",
        color: "#ef4444",
        icon: Calendar,
    },
    "USED": {
        name: "Đã sử dụng",
        color: "#6b7280",
        icon: FileText,
    }
};

const WARRANTY_PERIODS = [
    { value: 3, label: "3 tháng" },
    { value: 6, label: "6 tháng" },
    { value: 12, label: "12 tháng" },
    { value: 24, label: "24 tháng" },
    { value: 36, label: "36 tháng" },
];

// ======================= Utils =======================
const getWarrantyStatus = (endDate) => {
    if (!endDate) return "active";
    const today = new Date();
    const expiry = new Date(endDate);
    return expiry > today ? "active" : "expired";
};

const getRemainingDays = (expiryDate) => {
    if (!expiryDate) return null;
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

const formatDate = (dateString) => {
    if (!dateString) return "";
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString; // giữ nguyên nếu input là string đã format
    return d.toLocaleDateString("vi-VN");
};

// Tạo phiếu bảo hành + QR (bọc API, có fallback)
async function createWarrantyCard(customerId, warrantyData) {
    try {
        console.log("Creating warranty card:", { customerId, warrantyData });

        const apiData = {
            customerId: customerId,
            serialUnitId: warrantyData.serialUnitId || null,
            startDate: warrantyData.purchaseDate,
            months: parseInt(warrantyData.warrantyPeriod, 10),
            notes: warrantyData.notes || `Warranty for ${warrantyData.productName}`,
            productName: warrantyData.productName,
            productSerial: warrantyData.productSerial,
            invoiceNo: warrantyData.invoiceNo,
        };

        const response = await createWarranty(apiData);
        console.log("Create warranty API response:", response);

        if (response && (response.id || response.warrantyId)) {
            const code = response.warrantyCode || `WR${response.id || response.warrantyId}`;
            let qrCode;
            try {
                qrCode = await generateWarrantyQRCode(code);
            } catch (error) {
                console.error("Error generating QR code:", error);
                // Placeholder trắng nếu service QR lỗi
                qrCode =
                    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2ZmZiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5RUiBDb2RlPC90ZXh0Pjwvc3ZnPg==";
            }

            return {
                success: true,
                warranty: response,
                warrantyCode: code,
                qrCode,
            };
        }

        throw new Error("Invalid API response");
    } catch (error) {
        console.error("Error creating warranty:", error);
        // Fallback demo
        const warrantyCode = "DEMO-" + Date.now();
        let qrCode;
        try {
            qrCode = await generateWarrantyQRCode(warrantyCode);
        } catch (qrError) {
            console.error("Error generating QR code:", qrError);
            qrCode =
                "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2ZmZiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5ERU1PPC90ZXh0Pjwvc3ZnPg==";
        }
        return {
            success: false,
            error: error.message,
            warrantyCode,
            qrCode,
        };
    }
}

async function sendWarrantyCard(warrantyId, method) {
    // TODO: call API thực để gửi BH
    console.log("Sending warranty card:", { warrantyId, method });
    return { success: true };
}

// ======================= Component =======================
export default function DigitalWarranty({ customerId }) {
    const [warranties, setWarranties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [selectedWarranty, setSelectedWarranty] = useState(null);
    const [createForm, setCreateForm] = useState({
        productName: "",
        productSerial: "",
        invoiceNo: "",
        purchaseDate: "",
        warrantyPeriod: 12,
        notes: "",
    });
    const [creating, setCreating] = useState(false);
    const [generatingQR, setGeneratingQR] = useState({});
    const [apiStatus, setApiStatus] = useState("loading"); // loading | success | error

    // Load danh sách BH theo customerId
    useEffect(() => {
        const loadWarranties = async () => {
            try {
                setLoading(true);
                setError(null);
                setApiStatus("loading");

                if (!customerId) {
                    setWarranties([]);
                    setApiStatus("error");
                    setError("Thiếu customerId");
                    return;
                }

                console.log("Loading warranties for customer:", customerId);
                const data = await getWarrantyCards(customerId);

                // Dữ liệu đã được chuẩn hóa từ getWarrantyCards, cần tạo QR code ở đây
                const normalized = await Promise.all((data || []).map(async (w) => {
                    let qrCode = w.qrCode;

                    // Nếu chưa có QR code, tạo ngay tại đây
                    if (!qrCode && w.warrantyCode) {
                        try {
                            qrCode = await generateWarrantyQRCode(w.warrantyCode);
                            console.log(`Generated QR for ${w.warrantyCode}:`, qrCode?.substring(0, 50) + "...");
                        } catch (qrError) {
                            console.error("Error generating QR for", w.warrantyCode, qrError);
                            // Fallback to simple SVG QR
                            const simpleSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60"><rect width="60" height="60" fill="#f0f0f0" stroke="#ccc"/><text x="30" y="30" text-anchor="middle" dominant-baseline="middle" font-size="8" fill="#666">${w.warrantyCode}</text></svg>`;
                            qrCode = `data:image/svg+xml;base64,${btoa(simpleSvg)}`;
                        }
                    }

                    return {
                        ...w,
                        purchaseDate: formatDate(w.purchaseDate),
                        expiryDate: w.expiryDate ? formatDate(w.expiryDate) : "",
                        qrCode: qrCode
                    };
                }));

                setWarranties(normalized);
                setApiStatus("success");
                console.log("Warranties loaded successfully:", normalized.length, "items");
                console.log("First warranty QR code:", normalized[0]?.qrCode?.substring(0, 100) + "...");
                console.log("Warranty data sample:", normalized[0]);
            } catch (err) {
                console.error("Error loading warranties:", err);
                setError(err.message || "Lỗi không xác định");
                setApiStatus("error");
                setWarranties([]);
            } finally {
                setLoading(false);
            }
        };

        loadWarranties();
    }, [customerId]);

    // Tạo lại QR cho 1 BH
    const regenerateQRCode = async (warranty) => {
        if (!warranty) return;
        setGeneratingQR((prev) => ({ ...prev, [warranty.id]: true }));
        try {
            const code = warranty.warrantyCode || `WR${warranty.id}`;
            const newQRCode = await generateWarrantyQRCode(code);

            setWarranties((prev) =>
                prev.map((w) => (w.id === warranty.id ? { ...w, qrCode: newQRCode } : w))
            );

            if (selectedWarranty && selectedWarranty.id === warranty.id) {
                setSelectedWarranty((prev) => ({ ...prev, qrCode: newQRCode }));
            }

            alert("Tạo lại mã QR thành công!");
        } catch (error) {
            console.error("Error regenerating QR code:", error);
            alert("Tạo lại mã QR thất bại!");
        } finally {
            setGeneratingQR((prev) => ({ ...prev, [warranty.id]: false }));
        }
    };

    const handleCreateWarranty = async () => {
        if (!createForm.productName || !createForm.productSerial || !createForm.purchaseDate) {
            alert("Vui lòng điền đầy đủ thông tin!");
            return;
        }

        setCreating(true);
        try {
            console.log("Creating warranty with form data:", createForm);
            const result = await createWarrantyCard(customerId, createForm);

            if (result.success) {
                alert("Tạo phiếu bảo hành thành công!");
                setShowCreateForm(false);
                setCreateForm({
                    productName: "",
                    productSerial: "",
                    invoiceNo: "",
                    purchaseDate: "",
                    warrantyPeriod: 12,
                    notes: "",
                });

                // reload danh sách
                setApiStatus("loading");
                const newData = await getWarrantyCards(customerId);
                const normalized = (newData || []).map((w) => {
                    return {
                        ...w,
                        purchaseDate: formatDate(w.purchaseDate),
                        expiryDate: w.expiryDate ? formatDate(w.expiryDate) : "",
                    };
                });
                setWarranties(normalized);
                setApiStatus("success");
            } else {
                console.error("Create warranty failed:", result.error);
                alert(`Tạo phiếu bảo hành thất bại: ${result.error || "Unknown error"}`);
            }
        } catch (error) {
            console.error("Error creating warranty:", error);
            alert("Tạo phiếu bảo hành thất bại!");
        } finally {
            setCreating(false);
        }
    };

    const handleSendWarranty = async (warranty, method) => {
        try {
            await sendWarrantyCard(warranty.id, method);
            alert(`Gửi phiếu bảo hành qua ${method} thành công!`);
        } catch (error) {
            alert("Gửi phiếu bảo hành thất bại!");
        }
    };

    const downloadWarrantyPDF = (warranty) => {
        // TODO: Sinh PDF thực tế (vd: jsPDF + html2canvas)
        console.log("Download PDF for warranty:", warranty);
        alert("Tính năng download PDF sẽ được triển khai sau");
    };

    // ======================= Render =======================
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
                        <button onClick={() => window.location.reload()} className="retry-btn">
                            Thử lại
                        </button>
                        <button onClick={() => setShowCreateForm(true)} className="create-warranty-btn">
                            <FileText size={16} />
                            Tạo phiếu bảo hành mới
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="digital-warranty">
            {/* Debug QR Test - ENABLED */}
            <div style={{ padding: '10px', background: '#fff3cd', border: '1px solid #ffeaa7', marginBottom: '10px', borderRadius: '4px' }}>
                <h4>🔍 QR Debug Test</h4>
                <p>Test QR generation (should appear immediately):</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '5px', flexWrap: 'wrap' }}>
                    {/* Test 1: Static Base64 SVG */}
                    <div>
                        <p style={{ fontSize: '12px', margin: '0 0 5px 0' }}>Test 1: Static Base64</p>
                        <img
                            src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCI+PHJlY3Qgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBmaWxsPSIjZjBmMGYwIiBzdHJva2U9IiNjY2MiLz48dGV4dCB4PSIzMCIgeT0iMzAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIGZvbnQtc2l6ZT0iOCIgZmlsbD0iIzY2NiI+VEVTVDwvdGV4dD48L3N2Zz4="
                            alt="Static Test QR"
                            style={{ border: '1px solid #ccc' }}
                            width="60"
                            height="60"
                        />
                    </div>

                    {/* Test 2: URL Encoded SVG */}
                    <div>
                        <p style={{ fontSize: '12px', margin: '0 0 5px 0' }}>Test 2: URL Encoded</p>
                        <img
                            src="data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Crect width='60' height='60' fill='%23e0e0e0' stroke='%23999'/%3E%3Ctext x='30' y='30' text-anchor='middle' dominant-baseline='middle' font-size='8' fill='%23333'%3ETEST2%3C/text%3E%3C/svg%3E"
                            alt="URL Test QR"
                            style={{ border: '1px solid #ccc' }}
                            width="60"
                            height="60"
                        />
                    </div>

                    {/* Test 3: Function Generated */}
                    <div>
                        <p style={{ fontSize: '12px', margin: '0 0 5px 0' }}>Test 3: Generated QR</p>
                        <TestGeneratedQR />
                    </div>
                </div>
                <p style={{ fontSize: '11px', color: '#666', marginTop: '10px' }}>
                    Warranties count: {warranties.length} |
                    First warranty QR: {warranties[0]?.qrCode ? 'Has QR' : 'No QR'}
                </p>
            </div>

            <div className="warranty-header">
                <h3>
                    Phiếu bảo hành điện tử{" "}
                    {apiStatus === "success" && <CheckCircle2 size={18} className="api-success-icon" />}
                </h3>
                <div className="header-actions">
                    <small className="api-status">
                        API: {apiStatus === "success" ? "Kết nối thành công" : apiStatus}
                    </small>
                    <button className="create-warranty-btn" onClick={() => setShowCreateForm(true)}>
                        <FileText size={16} />
                        Tạo phiếu bảo hành
                    </button>
                </div>
            </div>

            {warranties.length === 0 ? (
                <div className="no-warranties">
                    <FileText size={48} className="no-warranty-icon" />
                    <p>Khách hàng chưa có phiếu bảo hành nào.</p>
                    <small>Đã kiểm tra qua API - không tìm thấy dữ liệu</small>
                    <button className="create-first-btn" onClick={() => setShowCreateForm(true)}>
                        Tạo phiếu bảo hành đầu tiên
                    </button>
                </div>
            ) : (
                <div className="warranty-grid">
                    {warranties.map((warranty) => {
                        const statusKey = warranty.status || "active";
                        const statusInfo = WARRANTY_STATUS[statusKey] || WARRANTY_STATUS.active;
                        const StatusIcon = statusInfo.icon;

                        // Ưu tiên sử dụng daysRemaining từ backend, fallback to calculation
                        const remainingDays = warranty.daysRemaining !== undefined ?
                            warranty.daysRemaining :
                            getRemainingDays(warranty.expiryDate);

                        return (
                            <div key={warranty.id} className="warranty-card">
                                <div className="warranty-card-header">
                                    <div className="warranty-info">
                                        <h4>{warranty.productName}</h4>
                                        <div className="warranty-code">Mã BH: {warranty.warrantyCode}</div>
                                        <div className="product-serial">
                                            {warranty.imei ? `IMEI: ${warranty.imei}` : `S/N: ${warranty.productSerial}`}
                                        </div>
                                    </div>

                                    <div className="warranty-qr">
                                        <div className="qr-container">
                                            <div style={{ fontSize: '10px', color: '#666' }}>
                                                Debug: {warranty.qrCode ? 'Has QR' : 'No QR'}
                                                {warranty.qrCode && ` (${warranty.qrCode.length} chars)`}
                                            </div>
                                            {warranty.qrCode ? (
                                                <img
                                                    src={warranty.qrCode}
                                                    alt={`QR Code cho ${warranty.warrantyCode}`}
                                                    title={`QR Code chứa mã bảo hành: ${warranty.warrantyCode}`}
                                                    width="60"
                                                    height="60"
                                                    onError={(e) => {
                                                        console.error("QR Image failed to load:", warranty.qrCode?.substring(0, 100));
                                                        e.target.style.display = 'none';
                                                        e.target.nextElementSibling.style.display = 'block';
                                                    }}
                                                    onLoad={() => {
                                                        console.log("QR Image loaded successfully for:", warranty.warrantyCode);
                                                    }}
                                                />
                                            ) : (
                                                <div className="qr-placeholder" style={{
                                                    width: '60px',
                                                    height: '60px',
                                                    border: '1px dashed #ccc',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontSize: '10px',
                                                    color: '#999'
                                                }}>
                                                    No QR
                                                </div>
                                            )}
                                            <div className="qr-error" style={{ display: 'none', color: 'red', fontSize: '10px' }}>
                                                QR Load Error
                                            </div>
                                            <div className="qr-info">
                                                <small>Mã QR</small>
                                            </div>
                                        </div>

                                        {generatingQR[warranty.id] ? (
                                            <div className="qr-loading">Đang tạo...</div>
                                        ) : (
                                            <button
                                                className="qr-regenerate-btn"
                                                onClick={() => regenerateQRCode(warranty)}
                                                title="Tạo lại mã QR"
                                            >
                                                <QrCode size={12} />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="warranty-details">
                                    <div className="detail-row">
                                        <span className="label">Ngày bắt đầu:</span>
                                        <span className="value">{warranty.purchaseDate}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="label">Hết hạn:</span>
                                        <span className="value">{warranty.expiryDate}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="label">Thời hạn:</span>
                                        <span className="value">{warranty.warrantyPeriod} tháng</span>
                                    </div>
                                    {warranty.imei && (
                                        <div className="detail-row">
                                            <span className="label">IMEI:</span>
                                            <span className="value">{warranty.imei}</span>
                                        </div>
                                    )}
                                    {warranty.daysRemaining !== undefined && (
                                        <div className="detail-row">
                                            <span className="label">Số ngày còn lại:</span>
                                            <span className="value" style={{
                                                color: warranty.daysRemaining > 30 ? '#10b981' :
                                                    warranty.daysRemaining > 0 ? '#f59e0b' : '#ef4444'
                                            }}>
                                                {warranty.daysRemaining > 0 ?
                                                    `${warranty.daysRemaining} ngày` :
                                                    warranty.daysRemaining === 0 ? 'Hết hạn hôm nay' :
                                                        `Đã quá hạn ${Math.abs(warranty.daysRemaining)} ngày`
                                                }
                                            </span>
                                        </div>
                                    )}
                                    {warranty.customerName && (
                                        <div className="detail-row">
                                            <span className="label">Khách hàng:</span>
                                            <span className="value">{warranty.customerName}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="warranty-status">
                                    <span
                                        className="status-badge"
                                        style={{ color: statusInfo.color, borderColor: statusInfo.color }}
                                    >
                                        <StatusIcon size={14} />
                                        {statusInfo.name}
                                    </span>

                                    {/* Hiển thị remaining days với logic cải tiến */}
                                    {remainingDays !== undefined && remainingDays !== null && (
                                        <span className={`remaining-days ${remainingDays <= 0 ? 'expired' :
                                            remainingDays <= 30 ? 'warning' : 'normal'
                                            }`}>
                                            {remainingDays > 0 ?
                                                `Còn ${remainingDays} ngày` :
                                                remainingDays === 0 ? 'Hết hạn hôm nay' :
                                                    `Quá hạn ${Math.abs(remainingDays)} ngày`
                                            }
                                        </span>
                                    )}

                                    {/* Cảnh báo sắp hết hạn */}
                                    {remainingDays > 0 && remainingDays <= 30 && (
                                        <span className="expiry-warning">⚠️ Sắp hết hạn!</span>
                                    )}
                                </div>

                                <div className="warranty-actions">
                                    <button className="action-btn view" onClick={() => setSelectedWarranty(warranty)}>
                                        <Search size={14} />
                                        Xem
                                    </button>

                                    <button className="action-btn download" onClick={() => downloadWarrantyPDF(warranty)}>
                                        <Download size={14} />
                                        PDF
                                    </button>

                                    <div className="send-dropdown">
                                        <button className="action-btn send">
                                            <Send size={14} />
                                            Gửi
                                        </button>
                                        <div className="dropdown-menu">
                                            <button onClick={() => handleSendWarranty(warranty, "email")}>Gửi Email</button>
                                            <button onClick={() => handleSendWarranty(warranty, "sms")}>Gửi SMS</button>
                                            <button onClick={() => handleSendWarranty(warranty, "zalo")}>Gửi Zalo</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Form tạo phiếu bảo hành */}
            {showCreateForm && (
                <div className="warranty-modal">
                    <div className="modal-content">
                        <h4>Tạo phiếu bảo hành mới</h4>

                        <div className="form-group">
                            <label>Tên sản phẩm *</label>
                            <input
                                type="text"
                                value={createForm.productName}
                                onChange={(e) => setCreateForm({ ...createForm, productName: e.target.value })}
                                placeholder="VD: iPhone 15 Pro"
                            />
                        </div>

                        <div className="form-group">
                            <label>Số serial *</label>
                            <input
                                type="text"
                                value={createForm.productSerial}
                                onChange={(e) => setCreateForm({ ...createForm, productSerial: e.target.value })}
                                placeholder="VD: F9K3L2M5P8"
                            />
                        </div>

                        <div className="form-group">
                            <label>Số hóa đơn</label>
                            <input
                                type="text"
                                value={createForm.invoiceNo}
                                onChange={(e) => setCreateForm({ ...createForm, invoiceNo: e.target.value })}
                                placeholder="VD: HD001"
                            />
                        </div>

                        <div className="form-group">
                            <label>Ngày mua *</label>
                            <input
                                type="date"
                                value={createForm.purchaseDate}
                                onChange={(e) => setCreateForm({ ...createForm, purchaseDate: e.target.value })}
                            />
                        </div>

                        <div className="form-group">
                            <label>Thời hạn bảo hành (tháng)</label>
                            <select
                                value={createForm.warrantyPeriod}
                                onChange={(e) =>
                                    setCreateForm({ ...createForm, warrantyPeriod: parseInt(e.target.value, 10) })
                                }
                            >
                                {WARRANTY_PERIODS.map((p) => (
                                    <option key={p.value} value={p.value}>
                                        {p.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Ghi chú</label>
                            <textarea
                                value={createForm.notes}
                                onChange={(e) => setCreateForm({ ...createForm, notes: e.target.value })}
                                placeholder="Ghi chú thêm (tuỳ chọn)"
                            />
                        </div>

                        <div className="modal-actions">
                            <button
                                className="cancel-btn"
                                onClick={() => {
                                    setShowCreateForm(false);
                                    setCreateForm({
                                        productName: "",
                                        productSerial: "",
                                        invoiceNo: "",
                                        purchaseDate: "",
                                        warrantyPeriod: 12,
                                        notes: "",
                                    });
                                }}
                            >
                                Hủy
                            </button>
                            <button className="submit-btn" onClick={handleCreateWarranty} disabled={creating}>
                                {creating ? "Đang tạo..." : "Tạo phiếu bảo hành"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal chi tiết */}
            {selectedWarranty && (
                <div className="warranty-detail-modal">
                    <div className="modal-content large">
                        <div className="modal-header">
                            <h4>Chi tiết phiếu bảo hành</h4>
                            <button className="close-btn" onClick={() => setSelectedWarranty(null)}>
                                ×
                            </button>
                        </div>

                        <div className="warranty-detail-content">
                            <div className="detail-left">
                                <h5>{selectedWarranty.productName}</h5>
                                <div className="detail-grid">
                                    <div className="detail-item">
                                        <strong>Mã bảo hành:</strong>
                                        <span>{selectedWarranty.warrantyCode}</span>
                                    </div>
                                    <div className="detail-item">
                                        <strong>Số serial:</strong>
                                        <span>{selectedWarranty.productSerial}</span>
                                    </div>
                                    <div className="detail-item">
                                        <strong>Ngày mua:</strong>
                                        <span>{selectedWarranty.purchaseDate}</span>
                                    </div>
                                    <div className="detail-item">
                                        <strong>Ngày hết hạn:</strong>
                                        <span>{selectedWarranty.expiryDate}</span>
                                    </div>
                                    <div className="detail-item">
                                        <strong>Thời hạn:</strong>
                                        <span>{selectedWarranty.warrantyPeriod} tháng</span>
                                    </div>
                                    {selectedWarranty.invoiceNo && (
                                        <div className="detail-item">
                                            <strong>Số hóa đơn:</strong>
                                            <span>{selectedWarranty.invoiceNo}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="detail-right">
                                <div className="qr-section">
                                    <h6>Mã QR bảo hành</h6>
                                    <div className="qr-detail-container">
                                        <img
                                            src={selectedWarranty.qrCode}
                                            alt={`QR Code cho ${selectedWarranty.warrantyCode}`}
                                            width="150"
                                            height="150"
                                        />

                                        <div className="qr-actions-detail">
                                            {generatingQR[selectedWarranty.id] ? (
                                                <div className="qr-loading">Đang tạo mã QR...</div>
                                            ) : (
                                                <button
                                                    className="qr-regenerate-detail-btn"
                                                    onClick={() => regenerateQRCode(selectedWarranty)}
                                                >
                                                    <QrCode size={14} />
                                                    Tạo lại QR
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="qr-info-detail">
                                        <p>
                                            <strong>Mã QR chứa:</strong> {selectedWarranty.warrantyCode}
                                        </p>
                                        <p>Quét mã để tra cứu bảo hành</p>
                                        <small>Mã QR được tạo tự động từ mã bảo hành</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

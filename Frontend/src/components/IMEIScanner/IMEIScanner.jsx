import React, { useState } from "react";
import { X, Scan, Search, Package, Smartphone, Camera, Hash, Info } from "lucide-react";
import BarcodeScanner from "../BarcodeScanner/TestSimple.jsx";
import "./IMEIScanner.css";

const IMEIScanner = ({
    isOpen,
    onClose,
    onScanSuccess,
    onScanError,
    title = "Quét IMEI/Barcode",
    subtitle = "Quét mã vạch hoặc nhập IMEI để tìm sản phẩm",
    placeholder = "Nhập IMEI/SKU/Barcode...",
    showManualInput = true,
    showInstructions = true,
    className = ""
}) => {
    const [showScanner, setShowScanner] = useState(false);
    const [manualInput, setManualInput] = useState("");
    const [isSearching, setIsSearching] = useState(false);

    const handleScanSuccess = (scannedText, scanType) => {
        console.log("✅ Barcode scan successful:", scannedText, "Type:", scanType);
        const detectedType = detectCodeType(scannedText);

        if (onScanSuccess) {
            onScanSuccess(scannedText, detectedType);
        }

        setShowScanner(false);
    };

    const handleScanError = (error) => {
        console.error("❌ Barcode scan error:", error);
        if (onScanError) {
            onScanError(error);
        }
    };

    const handleManualSearch = async () => {
        if (!manualInput.trim()) return;

        setIsSearching(true);
        try {
            if (onScanSuccess) {
                await onScanSuccess(manualInput.trim());
            }
            setManualInput("");
        } catch (error) {
            if (onScanError) {
                onScanError(error);
            }
        } finally {
            setIsSearching(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && manualInput.trim() && !isSearching) {
            handleManualSearch();
        }
    };

    // Detect code type for better UX
    const detectCodeType = (input) => {
        const cleaned = input.replace(/\s/g, '');
        if (/^\d{15}$/.test(cleaned)) {
            return { type: 'IMEI', icon: '📱', description: 'IMEI (15 số)' };
        } else if (/^\d{13}$/.test(cleaned)) {
            return { type: 'Barcode', icon: '📊', description: 'Barcode EAN-13' };
        } else if (/^\d{12}$/.test(cleaned)) {
            return { type: 'Barcode', icon: '📊', description: 'Barcode UPC-A' };
        } else if (/^\d{8}$/.test(cleaned)) {
            return { type: 'Barcode', icon: '📊', description: 'Barcode EAN-8' };
        } else if (cleaned.length > 0) {
            return { type: 'Code', icon: '🔍', description: 'Mã tùy chỉnh' };
        }
        return null;
    };

    const codeType = detectCodeType(manualInput);

    if (!isOpen) return null;

    return (
        <div className={`imei-scanner-overlay ${className}`}>
            <div className="imei-scanner-modal">
                {/* Header */}
                <div className="imei-scanner-header">
                    <div className="header-content">
                        <div className="header-icon">
                            <Smartphone size={24} />
                        </div>
                        <div className="header-text">
                            <h3>{title}</h3>
                            <p>{subtitle}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="close-btn">
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="imei-scanner-content">
                    {!showScanner && (
                        /* Options View */
                        <div className="scanner-options">
                            {/* Header Stats */}
                            <div className="options-header">
                                <div className="scan-stats">
                                    <div className="stat-item">
                                        <Camera size={16} />
                                        <span>Quét nhanh</span>
                                    </div>
                                    <div className="stat-item">
                                        <Hash size={16} />
                                        <span>Nhập thủ công</span>
                                    </div>
                                </div>
                            </div>

                            {/* Action Cards */}
                            <div className="action-cards">
                                {/* Scan Button */}
                                <div className="action-card scan-card">
                                    <button
                                        onClick={() => setShowScanner(true)}
                                        className="scan-btn"
                                    >
                                        <div className="card-content">
                                            <div className="scan-icon">
                                                <Scan size={28} />
                                                <div className="scan-pulse"></div>
                                            </div>
                                            <div className="scan-text">
                                                <h4>Quét bằng Camera</h4>
                                                <p>⚠️ Chỉ hỗ trợ QR Code. Với barcode vui lòng nhập thủ công bên dưới.</p>
                                            </div>
                                        </div>
                                        <div className="scan-badge">
                                            <span>Khuyến nghị</span>
                                        </div>
                                    </button>
                                </div>

                                {/* Manual Input */}
                                {showManualInput && (
                                    <div className="action-card manual-card">
                                        <div className="card-header">
                                            <Package size={18} />
                                            <span>Nhập thủ công - Dành cho Barcode/IMEI</span>
                                        </div>
                                        <div className="manual-input-section">
                                            <div className="barcode-info">
                                                <p style={{ fontSize: '13px', color: '#666', marginBottom: '8px' }}>
                                                    📊 Nhập số từ barcode (VD: 8600010112354567) hoặc IMEI
                                                </p>
                                            </div>
                                            <div className="input-group">
                                                <input
                                                    type="text"
                                                    placeholder="VD: 8600010112354567 (Barcode) hoặc 123456789012345 (IMEI)"
                                                    value={manualInput}
                                                    onChange={(e) => setManualInput(e.target.value)}
                                                    onKeyPress={handleKeyPress}
                                                    className="manual-input"
                                                    disabled={isSearching}
                                                />
                                                <button
                                                    onClick={handleManualSearch}
                                                    disabled={!manualInput.trim() || isSearching}
                                                    className="search-btn"
                                                >
                                                    {isSearching ? (
                                                        <div className="spinner"></div>
                                                    ) : (
                                                        <Search size={18} />
                                                    )}
                                                </button>
                                            </div>
                                            {codeType && (
                                                <div style={{
                                                    fontSize: '12px',
                                                    color: '#059669',
                                                    marginTop: '4px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '4px'
                                                }}>
                                                    <span>{codeType.icon}</span>
                                                    <span>Đã nhận diện: {codeType.description}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Instructions */}
                            {showInstructions && (
                                <div className="instructions-card">
                                    <div className="instructions-header">
                                        <Info size={16} />
                                        <span>Hướng dẫn sử dụng</span>
                                    </div>
                                    <div className="instructions-content">
                                        <div className="instruction-item">
                                            <div className="instruction-icon">1</div>
                                            <span>Quét mã vạch trên sản phẩm hoặc bao bì</span>
                                        </div>
                                        <div className="instruction-item">
                                            <div className="instruction-icon">2</div>
                                            <span>Hoặc nhập IMEI/SKU/Barcode vào ô tìm kiếm</span>
                                        </div>
                                        <div className="instruction-item">
                                            <div className="instruction-icon">3</div>
                                            <span>Hệ thống sẽ tự động tìm và thêm sản phẩm</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Barcode Scanner Modal */}
            <BarcodeScanner
                isOpen={showScanner}
                onClose={() => setShowScanner(false)}
                onScanSuccess={handleScanSuccess}
                onScanError={handleScanError}
                title="Quét IMEI/Barcode Sản Phẩm"
                subtitle="Hướng camera vào mã vạch, QR code hoặc IMEI để quét"
            />
        </div>
    );
};

export default IMEIScanner;

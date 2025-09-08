import React, { useState, useRef, useEffect } from 'react';
import { Camera, X, Flashlight, RotateCcw, CheckCircle, AlertCircle, BarChart3 } from 'lucide-react';
import QrScanner from 'qr-scanner';
import './QRScannerModal.css';

const QRScannerModal = ({
    isOpen,
    onClose,
    onScanSuccess,
    onScanError,
    title = "Quét Mã QR/Barcode",
    subtitle = "⚠️ Hiện tại chỉ hỗ trợ QR Code. Với barcode vui lòng nhập thủ công.",
    showInstructions = true,
    autoFormat = true,
    scanMode = "qr" // "qr", "barcode", "both" - temporarily only QR
}) => {
    const [isScanning, setIsScanning] = useState(false);
    const [scannedData, setScannedData] = useState(null);
    const [error, setError] = useState(null);
    const [hasPermission, setHasPermission] = useState(null);
    const [torchEnabled, setTorchEnabled] = useState(false);
    const [currentScanMode, setCurrentScanMode] = useState(scanMode);
    const [scannedType, setScannedType] = useState(null); // "qr" or "barcode"
    const videoRef = useRef(null);
    const qrScannerRef = useRef(null);
    const streamRef = useRef(null);

    // Close modal and cleanup
    const handleClose = () => {
        stopCamera();
        setIsScanning(false);
        setScannedData(null);
        setError(null);
        setHasPermission(null);
        setTorchEnabled(false);
        onClose();
    };

    // Request camera permission
    const requestCameraPermission = async () => {
        try {
            console.log("Requesting camera permission...");

            // Try environment camera first, then fallback to any camera
            let stream;
            try {
                stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: 'environment'
                    }
                });
                console.log("Environment camera accessed");
            } catch (envError) {
                console.log("Environment camera failed, trying any camera:", envError);
                stream = await navigator.mediaDevices.getUserMedia({
                    video: true
                });
                console.log("Any camera accessed");
            }

            console.log("Camera permission granted");
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                videoRef.current.play();
                console.log("Video stream started");
            }
            streamRef.current = stream;
            setHasPermission(true);
        } catch (error) {
            console.error('Camera permission error:', error);
            setHasPermission(false);
            setError('Không thể truy cập camera. Vui lòng cấp quyền camera.');
        }
    };

    // Stop camera and cleanup
    const stopCamera = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject;
            stream.getTracks().forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }

        if (qrScannerRef.current) {
            qrScannerRef.current.stop();
            qrScannerRef.current.destroy();
            qrScannerRef.current = null;
        }

        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }

        setIsScanning(false);
        setTorchEnabled(false);
    };

    // Start QR Scanner
    const startQRScanner = async () => {
        try {
            if (!videoRef.current) {
                console.error("Video element not available");
                return;
            }

            console.log("Starting QR Scanner...");

            qrScannerRef.current = new QrScanner(
                videoRef.current,
                result => {
                    console.log('QR Code detected:', result.data);
                    setScannedData(result.data);
                    setScannedType('qr');
                    setIsScanning(false);

                    // Call success callback
                    if (onScanSuccess) {
                        onScanSuccess(result.data, 'qr');
                    }
                },
                {
                    returnDetailedScanResult: true,
                    highlightScanRegion: true,
                    highlightCodeOutline: true,
                    maxScansPerSecond: 5,
                    preferredCamera: 'environment'
                }
            );

            await qrScannerRef.current.start();
            setIsScanning(true);
            setError(null);
            console.log("QR Scanner started successfully");

        } catch (error) {
            console.error('Error starting QR scanner:', error);
            setError('Không thể khởi động máy quét QR. Vui lòng thử lại.');
            setIsScanning(false);
            if (onScanError) {
                onScanError(error);
            }
        }
    };

    // Toggle flashlight/torch
    const toggleTorch = async () => {
        if (qrScannerRef.current) {
            try {
                await qrScannerRef.current.toggleFlash();
                setTorchEnabled(!torchEnabled);
            } catch (error) {
                console.error('Error toggling flashlight:', error);
                setError('Không thể bật/tắt đèn flash.');
            }
        }
    };

    // Restart scanning
    const restartScanning = () => {
        setScannedData(null);
        setError(null);
        setScannedType(null);
        if (hasPermission) {
            startQRScanner();
        } else {
            initializeCamera();
        }
    };

    // Initialize camera and scanner
    const initializeCamera = async () => {
        if (!isOpen) return;

        await requestCameraPermission();
        if (hasPermission !== false) {
            setTimeout(() => {
                startQRScanner();
            }, 500);
        }
    };

    // Initialize when modal opens
    useEffect(() => {
        if (isOpen) {
            initializeCamera();
        } else {
            stopCamera();
        }

        return () => {
            stopCamera();
        };
    }, [isOpen]);

    // Cleanup on permission change
    useEffect(() => {
        if (hasPermission === true && isOpen) {
            setTimeout(() => {
                startQRScanner();
            }, 500);
        }
    }, [hasPermission, isOpen]);

    // Don't render if modal is not open
    if (!isOpen) return null;

    return (
        <div className="qr-scanner-modal-overlay" onClick={handleClose}>
            <div className="qr-scanner-modal" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="qr-scanner-header">
                    <div className="scanner-title-section">
                        <h3 className="scanner-title">{title}</h3>
                        {subtitle && <p className="scanner-subtitle">{subtitle}</p>}
                    </div>
                    <button
                        className="close-button"
                        onClick={handleClose}
                        aria-label="Đóng"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Scanner Content */}
                <div className="qr-scanner-content">
                    {hasPermission === null && (
                        <div className="permission-loading">
                            <Camera size={48} className="loading-icon" />
                            <p>Đang yêu cầu quyền truy cập camera...</p>
                        </div>
                    )}

                    {hasPermission === false && (
                        <div className="permission-denied">
                            <AlertCircle size={48} className="error-icon" />
                            <h4>Không thể truy cập camera</h4>
                            <p>Vui lòng cấp quyền camera và thử lại</p>
                            <button
                                className="btn btn-primary"
                                onClick={initializeCamera}
                            >
                                Thử lại
                            </button>
                        </div>
                    )}

                    {hasPermission === true && (
                        <div className="scanner-video-container">
                            <video
                                ref={videoRef}
                                className="scanner-video"
                                playsInline
                                muted
                            />

                            {/* Scanning overlay */}
                            <div className="scanning-overlay">
                                <div className="scanning-frame">
                                    <div className="corner top-left"></div>
                                    <div className="corner top-right"></div>
                                    <div className="corner bottom-left"></div>
                                    <div className="corner bottom-right"></div>
                                </div>

                                {isScanning && (
                                    <div className="scanning-line"></div>
                                )}
                            </div>

                            {/* Controls */}
                            <div className="scanner-controls">
                                <button
                                    className={`control-button ${torchEnabled ? 'active' : ''}`}
                                    onClick={toggleTorch}
                                    title="Bật/tắt đèn flash"
                                >
                                    <Flashlight size={20} />
                                </button>

                                <button
                                    className="control-button"
                                    onClick={restartScanning}
                                    title="Quét lại"
                                >
                                    <RotateCcw size={20} />
                                </button>
                            </div>

                            {/* Instructions */}
                            {showInstructions && !scannedData && (
                                <div className="scan-instructions">
                                    <p>Hướng camera vào mã QR/barcode</p>
                                    <p>Giữ camera ổn định để quét tốt nhất</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Success Result */}
                    {scannedData && (
                        <div className="scan-result success">
                            <CheckCircle size={48} className="success-icon" />
                            <h4>Quét thành công!</h4>
                            <div className="scanned-data">
                                <p className="data-type">
                                    {scannedType === 'qr' ? 'QR Code' : 'Barcode'}
                                </p>
                                <p className="data-value">{scannedData}</p>
                            </div>
                            <div className="result-actions">
                                <button
                                    className="btn btn-primary"
                                    onClick={handleClose}
                                >
                                    Xong
                                </button>
                                <button
                                    className="btn btn-outline"
                                    onClick={restartScanning}
                                >
                                    Quét lại
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Error State */}
                    {error && (
                        <div className="scan-result error">
                            <AlertCircle size={48} className="error-icon" />
                            <h4>Có lỗi xảy ra</h4>
                            <p>{error}</p>
                            <button
                                className="btn btn-primary"
                                onClick={restartScanning}
                            >
                                Thử lại
                            </button>
                        </div>
                    )}

                    {/* Status indicator */}
                    <div className="status-indicator">
                        <div className={`status-dot ${isScanning ? 'scanning' : hasPermission ? 'ready' : 'error'}`}></div>
                        <span className="status-text">
                            {isScanning ? 'Đang quét...' :
                                hasPermission ? 'Sẵn sàng' :
                                    hasPermission === false ? 'Lỗi camera' : 'Khởi tạo...'}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QRScannerModal;

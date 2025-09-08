import React, { useState, useRef, useEffect } from 'react';
import { Camera, X, Flashlight, RotateCcw, CheckCircle, AlertCircle, BarChart3 } from 'lucide-react';
import QrScanner from 'qr-scanner';
// import { BrowserMultiFormatReader, NotFoundException } from '@zxing/library';
import './QRScanner.css';

const QRScanner = ({
    onScanSuccess,
    onScanError,
    onClose,
    title = "Quét Mã QR/Barcode",
    subtitle = "Hướng camera vào mã QR hoặc mã vạch để quét",
    showInstructions = true,
    autoFormat = true,
    className = "",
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
    // const barcodeReaderRef = useRef(null);

    // Test QR scanner functionality
    const testQRScanner = async () => {
        console.log("Testing QR Scanner...");
        console.log("QrScanner available:", typeof QrScanner);
        console.log("navigator.mediaDevices available:", !!navigator.mediaDevices);
        console.log("getUserMedia available:", !!navigator.mediaDevices?.getUserMedia);

        // Test camera list
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const cameras = devices.filter(device => device.kind === 'videoinput');
            console.log("Available cameras:", cameras.length);
            cameras.forEach((camera, index) => {
                console.log(`Camera ${index}:`, camera.label || `Camera ${index + 1}`);
            });
        } catch (err) {
            console.error("Cannot enumerate devices:", err);
        }
    };

    // Test on component mount
    useEffect(() => {
        testQRScanner();
    }, []);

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
    };    // Stop camera and cleanup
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

        // if (barcodeReaderRef.current) {
        //     barcodeReaderRef.current.reset();
        //     barcodeReaderRef.current = null;
        // }
    };

    // Start scanning
    const startScanning = async () => {
        if (!isScanning) {
            console.log("Starting scanning process...");
            setIsScanning(true);
            setError(null);
            setScannedData(null);
            setScannedType(null);

            try {
                await requestCameraPermission();

                // Wait for video to be ready
                if (videoRef.current) {
                    videoRef.current.onloadedmetadata = () => {
                        console.log("Video metadata loaded");
                    };
                }

                // Initialize QR Scanner if mode includes QR
                if ((currentScanMode === "qr" || currentScanMode === "both") && videoRef.current && !qrScannerRef.current) {
                    console.log("Initializing QR Scanner...");

                    // Add a small delay to ensure video is ready
                    setTimeout(async () => {
                        try {
                            qrScannerRef.current = new QrScanner(
                                videoRef.current,
                                (result) => {
                                    console.log("QR Scanner result:", result);
                                    if (result) {
                                        console.log("QR data:", result.data);
                                        setScannedData(result.data);
                                        setScannedType("qr");
                                        setIsScanning(false);
                                        stopCamera();
                                        if (onScanSuccess) onScanSuccess(result.data, "qr");
                                    }
                                },
                                {
                                    highlightScanRegion: true,
                                    highlightCodeOutline: true,
                                    preferredCamera: 'environment',
                                }
                            );
                            console.log("Starting QR Scanner...");
                            await qrScannerRef.current.start();
                            console.log("QR Scanner started successfully");
                        } catch (err) {
                            console.error("Error initializing QR Scanner:", err);
                            setError("Không thể khởi tạo QR Scanner: " + err.message);
                        }
                    }, 500);
                }

                // Barcode scanning temporarily disabled
                // Initialize Barcode Scanner if mode includes barcode
                // if ((currentScanMode === "barcode" || currentScanMode === "both") && videoRef.current) {
                //     barcodeReaderRef.current = new BrowserMultiFormatReader();

                //     // Start barcode scanning
                //     barcodeReaderRef.current.decodeFromVideoDevice(undefined, videoRef.current, (result, err) => {
                //         if (result) {
                //             setScannedData(result.getText());
                //             setScannedType("barcode");
                //             setIsScanning(false);
                //             stopCamera();
                //             if (onScanSuccess) onScanSuccess(result.getText(), "barcode");
                //         }
                //         if (err && !(err instanceof NotFoundException)) {
                //             console.error('Barcode scanning error:', err);
                //         }
                //     });
                // }

            } catch (error) {
                console.error('Scanning error:', error);
                setIsScanning(false);
                setError('Không thể khởi động camera: ' + error.message);
                if (onScanError) onScanError(error);
            }
        }
    };

    // Stop scanning
    const stopScanning = () => {
        setIsScanning(false);
        stopCamera();
    };

    // Toggle torch/flashlight
    const toggleTorch = async () => {
        if (qrScannerRef.current && qrScannerRef.current.hasFlash()) {
            try {
                await qrScannerRef.current.toggleFlash();
                setTorchEnabled(!torchEnabled);
            } catch (err) {
                console.error('Không thể bật/tắt đèn flash:', err);
                setError('Thiết bị không hỗ trợ đèn flash');
            }
        } else {
            setError('Thiết bị không hỗ trợ đèn flash');
        }
    };

    // Reset scanner
    const resetScanner = () => {
        setScannedData(null);
        setScannedType(null);
        setError(null);
        setIsScanning(false);
        stopCamera();
    };

    // Switch scan mode
    const switchScanMode = (mode) => {
        if (isScanning) {
            stopScanning();
        }
        setCurrentScanMode(mode);
        setError(null);
        setScannedData(null);
        setScannedType(null);
    };

    // Handle close
    const handleClose = () => {
        stopCamera();
        if (onClose) onClose();
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopCamera();
        };
    }, []);

    // Format scanned data for display
    const formatScannedData = (data, type) => {
        if (!autoFormat) {
            return <p className="qr-scan-raw-data">{data}</p>;
        }

        // Check if it's an IMEI (15 digits)
        if (type === "barcode" && /^\d{15}$/.test(data)) {
            return (
                <div className="qr-scan-formatted-data">
                    <p className="qr-scan-data-label">IMEI:</p>
                    <p className="qr-scan-imei">{data}</p>
                    <p className="qr-scan-imei-info">
                        <strong>TAC:</strong> {data.slice(0, 8)} |
                        <strong> SNR:</strong> {data.slice(8, 14)} |
                        <strong> CD:</strong> {data.slice(14)}
                    </p>
                </div>
            );
        }

        // Check if it's a UPC/EAN barcode
        if (type === "barcode" && /^\d{8,13}$/.test(data)) {
            return (
                <div className="qr-scan-formatted-data">
                    <p className="qr-scan-data-label">Mã vạch sản phẩm:</p>
                    <p className="qr-scan-barcode">{data}</p>
                    <p className="qr-scan-barcode-type">
                        {data.length === 13 ? 'EAN-13' :
                            data.length === 12 ? 'UPC-A' :
                                data.length === 8 ? 'EAN-8' : 'Barcode'}
                    </p>
                </div>
            );
        }

        try {
            // Try to parse as JSON
            const parsed = JSON.parse(data);
            return (
                <div className="qr-scan-formatted-data">
                    <p className="qr-scan-data-label">Dữ liệu JSON:</p>
                    <pre className="qr-scan-json-data">
                        {JSON.stringify(parsed, null, 2)}
                    </pre>
                </div>
            );
        } catch {
            // Check if it's a URL
            if (data.startsWith('http://') || data.startsWith('https://')) {
                return (
                    <div className="qr-scan-formatted-data">
                        <p className="qr-scan-data-label">Liên kết:</p>
                        <a href={data} target="_blank" rel="noopener noreferrer" className="qr-scan-link">
                            {data}
                        </a>
                    </div>
                );
            }

            // Check if it's a WiFi QR code
            if (data.startsWith('WIFI:')) {
                const wifiData = data.match(/WIFI:T:([^;]*);S:([^;]*);P:([^;]*);/);
                if (wifiData) {
                    return (
                        <div className="qr-scan-formatted-data">
                            <p className="qr-scan-data-label">Thông tin WiFi:</p>
                            <p><strong>Tên mạng:</strong> {wifiData[2]}</p>
                            <p><strong>Loại bảo mật:</strong> {wifiData[1]}</p>
                            <p><strong>Mật khẩu:</strong> {wifiData[3]}</p>
                        </div>
                    );
                }
            }

            // Check if it's a phone number
            if (data.match(/^\+?[\d\s\-\(\)]+$/)) {
                return (
                    <div className="qr-scan-formatted-data">
                        <p className="qr-scan-data-label">Số điện thoại:</p>
                        <a href={`tel:${data}`} className="qr-scan-phone">
                            {data}
                        </a>
                    </div>
                );
            }

            // Check if it's an email
            if (data.includes('@') && data.includes('.')) {
                return (
                    <div className="qr-scan-formatted-data">
                        <p className="qr-scan-data-label">Email:</p>
                        <a href={`mailto:${data}`} className="qr-scan-email">
                            {data}
                        </a>
                    </div>
                );
            }

            // Default: plain text
            return (
                <div className="qr-scan-formatted-data">
                    <p className="qr-scan-data-label">
                        {type === "barcode" ? "Mã vạch:" : "Văn bản:"}
                    </p>
                    <p className="qr-scan-text">{data}</p>
                </div>
            );
        }
    };

    return (
        <div className={`qr-scanner-container ${className}`}>
            <div className="qr-scanner-header">
                <div className="qr-scanner-title-section">
                    <h2 className="qr-scanner-title">{title}</h2>
                    <p className="qr-scanner-subtitle">{subtitle}</p>
                </div>
                <button
                    onClick={handleClose}
                    className="qr-scanner-close-btn"
                    aria-label="Đóng"
                >
                    <X size={24} />
                </button>
            </div>

            <div className="qr-scanner-content">
                {/* Camera View */}
                <div className="qr-scanner-camera-container">
                    <video
                        ref={videoRef}
                        className="qr-scanner-video"
                        playsInline
                        muted
                        style={{ display: hasPermission === false ? 'none' : 'block' }}
                    />

                    {/* Debug Info */}
                    {isScanning && (
                        <div style={{
                            position: 'absolute',
                            top: '10px',
                            left: '10px',
                            background: 'rgba(0,0,0,0.7)',
                            color: 'white',
                            padding: '5px',
                            fontSize: '12px',
                            borderRadius: '4px',
                            zIndex: 1000
                        }}>
                            QR Scanner: {qrScannerRef.current ? 'Active' : 'Not Active'}<br />
                            Video: {videoRef.current ? 'Ready' : 'Not Ready'}<br />
                            Stream: {streamRef.current ? 'Connected' : 'Not Connected'}
                        </div>
                    )}

                    {/* Scanning overlay */}
                    {isScanning && (
                        <div className="qr-scanner-overlay">
                            <div className="qr-scanner-frame">
                                <div className="qr-scanner-corner qr-scanner-corner-tl"></div>
                                <div className="qr-scanner-corner qr-scanner-corner-tr"></div>
                                <div className="qr-scanner-corner qr-scanner-corner-bl"></div>
                                <div className="qr-scanner-corner qr-scanner-corner-br"></div>
                                <div className="qr-scanner-line"></div>
                            </div>
                        </div>
                    )}

                    {/* Permission denied state */}
                    {hasPermission === false && (
                        <div className="qr-scanner-permission-denied">
                            <AlertCircle size={64} className="qr-scanner-permission-icon" />
                            <h3>Không thể truy cập camera</h3>
                            <p>Vui lòng cấp quyền camera để sử dụng tính năng quét QR</p>
                            <button
                                onClick={requestCameraPermission}
                                className="qr-scanner-retry-btn"
                            >
                                Thử lại
                            </button>
                        </div>
                    )}
                </div>

                {/* Controls */}
                <div className="qr-scanner-controls">
                    {/* Scan Mode Toggle */}
                    {scanMode === "both" && (
                        <div className="qr-scanner-mode-toggle">
                            <button
                                onClick={() => switchScanMode("qr")}
                                className={`qr-scanner-mode-btn ${currentScanMode === "qr" ? "active" : ""}`}
                            >
                                QR Code
                            </button>
                            <button
                                onClick={() => switchScanMode("barcode")}
                                className={`qr-scanner-mode-btn ${currentScanMode === "barcode" ? "active" : ""}`}
                            >
                                <BarChart3 size={16} />
                                Barcode
                            </button>
                            <button
                                onClick={() => switchScanMode("both")}
                                className={`qr-scanner-mode-btn ${currentScanMode === "both" ? "active" : ""}`}
                            >
                                Cả hai
                            </button>
                        </div>
                    )}

                    {!isScanning ? (
                        <button
                            onClick={startScanning}
                            className="qr-scanner-start-btn"
                            disabled={hasPermission === false}
                        >
                            <Camera size={20} />
                            {currentScanMode === "qr" ? "Quét QR Code" :
                                currentScanMode === "barcode" ? "Quét Barcode" :
                                    "Bắt đầu quét"}
                        </button>
                    ) : (
                        <button
                            onClick={stopScanning}
                            className="qr-scanner-stop-btn"
                        >
                            <X size={20} />
                            Dừng quét
                        </button>
                    )}

                    {isScanning && (
                        <>
                            <button
                                onClick={toggleTorch}
                                className={`qr-scanner-torch-btn ${torchEnabled ? 'active' : ''}`}
                            >
                                <Flashlight size={20} />
                                {torchEnabled ? 'Tắt flash' : 'Bật flash'}
                            </button>

                            <button
                                onClick={resetScanner}
                                className="qr-scanner-reset-btn"
                            >
                                <RotateCcw size={20} />
                                Làm mới
                            </button>

                            {/* Test button for debugging */}
                            <button
                                onClick={() => {
                                    console.log("Test QR scan triggered");
                                    setScannedData("Test QR Data: https://example.com");
                                    setScannedType("qr");
                                    setIsScanning(false);
                                }}
                                className="qr-scanner-test-btn"
                                style={{ backgroundColor: '#f39c12', color: 'white' }}
                            >
                                Test Scan
                            </button>
                        </>
                    )}
                </div>

                {/* Instructions */}
                {showInstructions && !scannedData && !error && (
                    <div className="qr-scanner-instructions">
                        <ul>
                            <li>
                                {currentScanMode === "qr" ? "Hướng camera vào mã QR" :
                                    currentScanMode === "barcode" ? "Hướng camera vào mã vạch (IMEI, UPC, EAN...)" :
                                        "Hướng camera vào mã QR hoặc mã vạch"}
                            </li>
                            <li>Giữ thiết bị ổn định</li>
                            <li>Đảm bảo mã được chiếu sáng tốt</li>
                            <li>
                                {currentScanMode === "barcode" ? "Mã vạch sẽ được quét tự động" :
                                    "Mã sẽ được quét tự động"}
                            </li>
                            {currentScanMode === "barcode" && (
                                <li><strong>Hỗ trợ:</strong> IMEI, UPC, EAN, Code 128, Code 39...</li>
                            )}
                        </ul>
                    </div>
                )}

                {/* Error Display */}
                {error && (
                    <div className="qr-scanner-error">
                        <AlertCircle size={20} />
                        <span>{error}</span>
                        <button onClick={() => setError(null)} className="qr-scanner-error-close">
                            <X size={16} />
                        </button>
                    </div>
                )}

                {/* Scanned Result */}
                {scannedData && (
                    <div className="qr-scanner-result">
                        <div className="qr-scanner-result-header">
                            <CheckCircle size={24} className="qr-scanner-success-icon" />
                            <h3>
                                {scannedType === "qr" ? "Quét QR Code thành công!" :
                                    scannedType === "barcode" ? "Quét Barcode thành công!" :
                                        "Quét thành công!"}
                            </h3>
                        </div>

                        <div className="qr-scanner-result-content">
                            {formatScannedData(scannedData, scannedType)}
                        </div>

                        <div className="qr-scanner-result-actions">
                            <button
                                onClick={resetScanner}
                                className="qr-scanner-scan-again-btn"
                            >
                                <RotateCcw size={20} />
                                Quét lại
                            </button>

                            <button
                                onClick={() => {
                                    navigator.clipboard.writeText(scannedData);
                                    alert('Đã sao chép vào clipboard!');
                                }}
                                className="qr-scanner-copy-btn"
                            >
                                Sao chép
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default QRScanner;

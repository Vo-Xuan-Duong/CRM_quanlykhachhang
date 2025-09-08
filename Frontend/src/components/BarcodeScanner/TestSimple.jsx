import React, { useEffect, useRef, useState } from 'react';
import { X, Camera, Scan, AlertCircle, CheckCircle, Keyboard } from 'lucide-react';
import './BarcodeScanner.css';

function BarcodeScanner(props) {
    const {
        isOpen,
        onClose,
        onScanSuccess,
        onScanError,
        title = "Quét Mã QR/Barcode",
        subtitle = "Sử dụng camera hoặc nhập thủ công"
    } = props;

    const [isScanning, setIsScanning] = useState(false);
    const [scannedData, setScannedData] = useState(null);
    const [error, setError] = useState(null);
    const [manualInput, setManualInput] = useState('');
    const [showManualInput, setShowManualInput] = useState(false);
    const [libraryLoaded, setLibraryLoaded] = useState(false);
    const videoRef = useRef(null);

    useEffect(() => {
        if (isOpen) {
            loadZXingLibrary();
        }
        return () => {
            cleanupScanner();
        };
    }, [isOpen]);

    const loadZXingLibrary = () => {
        if (window.ZXing) {
            setLibraryLoaded(true);
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://unpkg.com/@zxing/library@latest/umd/index.min.js';
        script.onload = () => {
            setLibraryLoaded(true);
        };
        script.onerror = () => {
            setError("Không thể tải thư viện quét mã");
            setShowManualInput(true);
        };
        document.head.appendChild(script);
    };

    const startScanner = async () => {
        try {
            setError(null);

            if (!videoRef.current || !window.ZXing) {
                throw new Error("Camera hoặc thư viện không khả dụng");
            }

            const codeReader = new window.ZXing.BrowserMultiFormatReader();

            const constraints = {
                video: {
                    facingMode: 'environment',
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            };

            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            videoRef.current.srcObject = stream;
            await videoRef.current.play();

            codeReader.decodeFromVideoDevice(undefined, videoRef.current, (result, err) => {
                if (result) {
                    const scannedText = result.getText();
                    const scanType = detectScanType(scannedText);

                    setScannedData(scannedText);
                    setIsScanning(false);
                    setError(null);

                    if (onScanSuccess) {
                        onScanSuccess(scannedText, scanType);
                    }

                    cleanupScanner();
                }
            });

            setIsScanning(true);

        } catch (error) {
            setError("Không thể khởi động camera: " + error.message);
            setIsScanning(false);
            setShowManualInput(true);

            if (onScanError) {
                onScanError(error);
            }
        }
    };

    const detectScanType = (data) => {
        if (!data) return 'Unknown';

        if (/^\d{13}$/.test(data)) {
            return 'EAN-13 Barcode';
        } else if (/^\d{12}$/.test(data)) {
            return 'UPC-A Barcode';
        } else if (/^\d{15}$/.test(data)) {
            return 'IMEI';
        } else if (data.includes('http')) {
            return 'QR Code';
        }
        return 'Code';
    };

    const cleanupScanner = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const tracks = videoRef.current.srcObject.getTracks();
            tracks.forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }
        setIsScanning(false);
    };

    const handleClose = () => {
        cleanupScanner();
        setScannedData(null);
        setError(null);
        setManualInput('');
        setShowManualInput(false);
        onClose();
    };

    const handleManualSubmit = () => {
        if (manualInput.trim()) {
            const scanType = detectScanType(manualInput.trim());

            if (onScanSuccess) {
                onScanSuccess(manualInput.trim(), scanType);
            }

            handleClose();
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleManualSubmit();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="barcode-scanner-overlay">
            <div className="barcode-scanner-modal">
                <div className="scanner-header">
                    <div className="header-content">
                        <div className="header-icon">
                            <Scan size={24} />
                        </div>
                        <div className="header-text">
                            <h3>{title}</h3>
                            <p>{subtitle}</p>
                        </div>
                    </div>
                    <button onClick={handleClose} className="close-btn">
                        <X size={20} />
                    </button>
                </div>

                <div className="scanner-content">
                    {error ? (
                        <div className="error-state">
                            <AlertCircle size={48} color="#ef4444" />
                            <h4>Lỗi</h4>
                            <p>{error}</p>
                            <button
                                onClick={() => setShowManualInput(true)}
                                className="manual-btn"
                            >
                                <Keyboard size={16} />
                                Nhập thủ công
                            </button>
                        </div>
                    ) : scannedData ? (
                        <div className="success-state">
                            <CheckCircle size={48} color="#10b981" />
                            <h4>Quét thành công!</h4>
                            <div className="scanned-data">
                                <p>Dữ liệu quét được:</p>
                                <code>{scannedData}</code>
                            </div>
                            <button onClick={handleClose} className="close-success-btn">
                                Đóng
                            </button>
                        </div>
                    ) : showManualInput ? (
                        <div className="manual-input-state">
                            <h4>Nhập mã thủ công</h4>
                            <input
                                type="text"
                                value={manualInput}
                                onChange={(e) => setManualInput(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="Nhập mã vạch, IMEI, SKU..."
                                className="manual-input-field"
                                autoFocus
                            />
                            <div className="manual-input-actions">
                                <button
                                    onClick={handleManualSubmit}
                                    className="submit-btn"
                                    disabled={!manualInput.trim()}
                                >
                                    Xác nhận
                                </button>
                                <button
                                    onClick={() => setShowManualInput(false)}
                                    className="camera-btn"
                                >
                                    Camera
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="scanning-state">
                            <video
                                ref={videoRef}
                                className="scanner-video"
                                playsInline
                                muted
                                autoPlay
                            />

                            <div className="scanner-controls">
                                {!isScanning ? (
                                    <button
                                        onClick={startScanner}
                                        className="start-scan-btn"
                                        disabled={!libraryLoaded}
                                    >
                                        <Camera size={20} />
                                        {libraryLoaded ? 'Bắt đầu quét' : 'Đang tải...'}
                                    </button>
                                ) : (
                                    <p>Đang quét... Hướng camera vào mã</p>
                                )}

                                <button
                                    onClick={() => setShowManualInput(true)}
                                    className="manual-input-btn"
                                >
                                    <Keyboard size={16} />
                                    Nhập thủ công
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default BarcodeScanner;

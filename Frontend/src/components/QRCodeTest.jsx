import React, { useState, useEffect } from 'react';
import { generateWarrantyQRCode } from '../api/warranties';
import { QrCode, RefreshCw } from 'lucide-react';

export default function QRCodeTest() {
    const [qrCode, setQrCode] = useState('');
    const [warrantyCode, setWarrantyCode] = useState('BH2024001');
    const [loading, setLoading] = useState(false);

    const generateQR = async () => {
        if (!warrantyCode.trim()) return;

        setLoading(true);
        try {
            const qr = await generateWarrantyQRCode(warrantyCode);
            setQrCode(qr);
        } catch (error) {
            console.error('Error generating QR:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        generateQR();
    }, []);

    return (
        <div style={{
            padding: '20px',
            background: 'white',
            borderRadius: '8px',
            margin: '20px',
            textAlign: 'center'
        }}>
            <h3>Test QR Code Generation</h3>

            <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px' }}>
                    Mã bảo hành:
                </label>
                <input
                    type="text"
                    value={warrantyCode}
                    onChange={(e) => setWarrantyCode(e.target.value)}
                    style={{
                        padding: '8px 12px',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        marginRight: '10px'
                    }}
                />
                <button
                    onClick={generateQR}
                    disabled={loading}
                    style={{
                        padding: '8px 16px',
                        background: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                    }}
                >
                    {loading ? (
                        <RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} />
                    ) : (
                        <QrCode size={14} />
                    )}
                    {loading ? ' Đang tạo...' : ' Tạo QR'}
                </button>
            </div>

            {qrCode && (
                <div>
                    <img src={qrCode} alt={`QR Code for ${warrantyCode}`} width="200" height="200" />
                    <p style={{ marginTop: '10px', color: '#666' }}>
                        QR Code chứa mã: <strong>{warrantyCode}</strong>
                    </p>
                </div>
            )}

            <style jsx>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}

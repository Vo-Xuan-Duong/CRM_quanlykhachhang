import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRScannerModal } from '../../components/QRScannerModal';
import { QrCode, ArrowLeft, Loader2 } from 'lucide-react';
import { getWarrantyByCode, lookupWarranty } from '../../api/warranties';
import './QRScanPage.css';

const QRScanPage = () => {
  const navigate = useNavigate();
  const [showScanner, setShowScanner] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // Auto-open scanner when page loads
  useEffect(() => {
    setShowScanner(true);
  }, []);

  // Function to search warranty by code
  const searchWarrantyByCode = async (code) => {
    setIsSearching(true);
    setErrorMessage('');
    setSearchResult(null);

    try {
      console.log(`Searching warranty for code: ${code}`);

      // Try multiple search approaches
      let result = null;

      // 1. Search by warranty code
      try {
        result = await getWarrantyByCode(code);
        console.log('Found warranty by code:', result);
      } catch (codeError) {
        console.log('Warranty code not found, trying IMEI lookup...');

        // 2. Search by IMEI if code search fails
        try {
          const lookupResult = await lookupWarranty({ imei: code });
          result = lookupResult;
          console.log('Found warranty by IMEI:', result);
        } catch (imeiError) {
          console.log('IMEI lookup failed, trying phone lookup...');

          // 3. Search by phone if IMEI fails
          try {
            const phoneResult = await lookupWarranty({ phone: code });
            result = phoneResult;
            console.log('Found warranty by phone:', result);
          } catch (phoneError) {
            throw new Error('Không tìm thấy bảo hành với mã này');
          }
        }
      }

      if (result && (result.data || result.id)) {
        const warranty = result.data || result;

        // Navigate immediately to warranty management page with result
        console.log('Navigating to warranty lookup with result:', warranty);
        navigate('/warranty-lookup', {
          state: {
            foundWarranty: warranty,
            searchTerm: data,
            fromQRScan: true
          }
        });
        return; // Exit early, no need to set search result
      } else {
        throw new Error('Không tìm thấy thông tin bảo hành');
      }

    } catch (error) {
      console.error('Warranty search error:', error);

      // Show error and navigate to warranty lookup for manual search
      navigate('/warranty-lookup', {
        state: {
          searchError: error.message || 'Lỗi khi tìm kiếm bảo hành',
          searchTerm: data,
          fromQRScan: true
        }
      });
    } finally {
      setIsSearching(false);
    }
  };

  // Handle successful QR scan
  const handleScanSuccess = async (data, type) => {
    console.log(`${type?.toUpperCase() || 'QR'} Scanned successfully:`, data);
    setShowScanner(false);

    // Search for warranty using the scanned code
    await searchWarrantyByCode(data);
  };

  // Handle scan errors
  const handleScanError = (error) => {
    console.error('QR Scan error:', error);
  };

  // Handle close - navigate back
  const handleClose = () => {
    setShowScanner(false);
    navigate(-1);
  };

  // Handle manual scanner open
  const handleOpenScanner = () => {
    setShowScanner(true);
  };

  return (
    <div className="qr-scan-page">
      {/* Page Header */}
      <div className="qr-scan-header">
        <button
          className="back-button"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={20} />
          Quay lại
        </button>
        <h1>Quét Mã QR</h1>
      </div>

      {/* Page Content */}
      <div className="qr-scan-content">
        {/* Loading State */}
        {isSearching && (
          <div className="search-loading">
            <Loader2 size={48} className="spinner" />
            <h2>Đang tìm kiếm bảo hành...</h2>
            <p>Vui lòng đợi trong giây lát</p>
          </div>
        )}

        {/* Loading State */}
        {isSearching && (
          <div className="search-loading">
            <Loader2 size={48} className="spinner" />
            <h2>Đang tìm kiếm bảo hành...</h2>
            <p>Vui lòng đợi trong giây lát</p>
          </div>
        )}

        {/* Initial State - Show scanner interface */}
        {!isSearching && (
          <>
            <div className="scan-intro">
              <QrCode size={64} className="qr-icon" />
              <h2>Quét mã QR hoặc Barcode</h2>
              <p>Nhấn vào nút bên dưới để mở camera và bắt đầu quét mã</p>
            </div>

            <button
              className="open-scanner-btn"
              onClick={handleOpenScanner}
            >
              <QrCode size={20} />
              Mở máy quét
            </button>

            <div className="scan-tips">
              <h3>Mẹo quét hiệu quả:</h3>
              <ul>
                <li>Giữ camera ổn định và hướng thẳng vào mã</li>
                <li>Đảm bảo ánh sáng đủ để camera có thể nhận diện</li>
                <li>Giữ khoảng cách phù hợp (10-30cm)</li>
                <li>Tránh bóng che và phản quang</li>
              </ul>
            </div>
          </>
        )}
      </div>

      {/* QR Scanner Modal */}
      <QRScannerModal
        isOpen={showScanner}
        onClose={handleClose}
        onScanSuccess={handleScanSuccess}
        onScanError={handleScanError}
        title="Quét Mã QR"
        subtitle="Hướng camera vào mã QR để quét"
        showInstructions={true}
        autoFormat={true}
      />
    </div>
  );
};

export default QRScanPage;
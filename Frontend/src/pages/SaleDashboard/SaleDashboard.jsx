import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ShoppingCart,
    Search,
    QrCode,
    CreditCard,
    Users,
    TrendingUp,
    Package,
    Shield,
    Phone,
    Scan,
    Plus,
    Eye,
    FileText,
    DollarSign
} from 'lucide-react';
import '../../components/common/CommonStyles.css';
import './SaleDashboard.css';

// Import QR Code generator
import QRCode from 'qrcode';

// Import APIs
import { getMyOrders } from '../../api/OrderManagement';
import { listCustomers } from '../../api/CustomerManagement';

const SaleDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        todayOrders: 0,
        todayRevenue: 0,
        pendingOrders: 0,
        totalCustomers: 0
    });
    const [searchType, setSearchType] = useState('phone'); // 'phone' or 'qr'
    const [searchValue, setSearchValue] = useState('');
    const [isScanning, setIsScanning] = useState(false);
    const [qrCodeData, setQrCodeData] = useState('');
    const [showQRCode, setShowQRCode] = useState(false);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            // Load orders statistics
            const ordersResponse = await getMyOrders();
            const orders = ordersResponse.data || [];

            const today = new Date().toDateString();
            const todayOrders = orders.filter(order =>
                new Date(order.createdAt).toDateString() === today
            );

            const todayRevenue = todayOrders.reduce((sum, order) =>
                sum + (order.totalAmount || 0), 0
            );

            const pendingOrders = orders.filter(order =>
                order.status === 'PENDING'
            ).length;

            // Load customers count
            const customersResponse = await listCustomers({ page: 0, size: 1000 });
            const totalCustomers = customersResponse?.length || 0;

            setStats({
                todayOrders: todayOrders.length,
                todayRevenue,
                pendingOrders,
                totalCustomers
            });
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        }
    };

    const handleWarrantySearch = () => {
        if (!searchValue.trim()) {
            alert('Vui lòng nhập thông tin tìm kiếm');
            return;
        }

        // Navigate to warranty lookup with search params
        navigate(`/warranty?${searchType}=${encodeURIComponent(searchValue)}`);
    };

    const handleQRScan = () => {
        setIsScanning(true);
        // Navigate to QR scanner
        navigate('/qr-scan');
    };

    const handleCreateOrder = () => {
        navigate('/orders/create');
    };

    const handleViewMyOrders = () => {
        navigate('/orders?filter=my');
    };

    const handleViewMyPayments = () => {
        navigate('/payments?filter=my');
    };

    const generatePaymentQR = async (orderData) => {
        try {
            // Tạo thông tin thanh toán
            const paymentInfo = {
                bankAccount: "1234567890",
                bankName: "VietcomBank",
                amount: orderData.totalAmount,
                content: `Thanh toan don hang ${orderData.orderCode}`,
                orderCode: orderData.orderCode
            };

            // Tạo chuỗi QR code cho thanh toán
            const qrString = `BANK:${paymentInfo.bankName}|ACC:${paymentInfo.bankAccount}|AMOUNT:${paymentInfo.amount}|CONTENT:${paymentInfo.content}`;

            // Generate QR code
            const qrCodeDataURL = await QRCode.toDataURL(qrString, {
                width: 256,
                margin: 2
            });

            setQrCodeData(qrCodeDataURL);
            setShowQRCode(true);
        } catch (error) {
            console.error('Error generating QR code:', error);
            alert('Lỗi tạo mã QR thanh toán');
        }
    };

    const printQRCode = () => {
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Mã QR Thanh Toán</title>
                    <style>
                        body { 
                            display: flex; 
                            justify-content: center; 
                            align-items: center; 
                            height: 100vh; 
                            margin: 0; 
                            font-family: Arial, sans-serif;
                        }
                        .qr-container {
                            text-align: center;
                            padding: 20px;
                            border: 2px solid #000;
                        }
                        .qr-title {
                            margin-bottom: 15px;
                            font-size: 18px;
                            font-weight: bold;
                        }
                        .qr-image {
                            margin: 15px 0;
                        }
                        .qr-info {
                            margin-top: 15px;
                            font-size: 14px;
                        }
                    </style>
                </head>
                <body>
                    <div class="qr-container">
                        <div class="qr-title">MÃ QR THANH TOÁN</div>
                        <div class="qr-image">
                            <img src="${qrCodeData}" alt="QR Code" />
                        </div>
                        <div class="qr-info">
                            <p>Quét mã để thanh toán</p>
                            <p>Ngày: ${new Date().toLocaleDateString('vi-VN')}</p>
                        </div>
                    </div>
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    };

    return (
        <div className="sale-dashboard">
            <div className="dashboard-header">
                <h1>Dashboard Nhân Viên Sale</h1>
                <p>Chào mừng bạn đến với workspace dành riêng cho nhân viên bán hàng</p>
            </div>

            {/* Statistics Cards */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">
                        <ShoppingCart size={24} />
                    </div>
                    <div className="stat-content">
                        <h3>{stats.todayOrders}</h3>
                        <p>Đơn hàng hôm nay</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <DollarSign size={24} />
                    </div>
                    <div className="stat-content">
                        <h3>{stats.todayRevenue.toLocaleString('vi-VN')}₫</h3>
                        <p>Doanh thu hôm nay</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <Package size={24} />
                    </div>
                    <div className="stat-content">
                        <h3>{stats.pendingOrders}</h3>
                        <p>Đơn chờ xử lý</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <Users size={24} />
                    </div>
                    <div className="stat-content">
                        <h3>{stats.totalCustomers}</h3>
                        <p>Tổng khách hàng</p>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="quick-actions">
                <h2>Chức năng chính</h2>

                {/* Warranty Check Section */}
                <div className="action-section">
                    <h3>
                        <Shield size={20} />
                        Kiểm tra bảo hành
                    </h3>
                    <div className="warranty-search">
                        <div className="search-type-selector">
                            <label>
                                <input
                                    type="radio"
                                    value="phone"
                                    checked={searchType === 'phone'}
                                    onChange={(e) => setSearchType(e.target.value)}
                                />
                                Số điện thoại
                            </label>
                            <label>
                                <input
                                    type="radio"
                                    value="qr"
                                    checked={searchType === 'qr'}
                                    onChange={(e) => setSearchType(e.target.value)}
                                />
                                Mã QR
                            </label>
                        </div>

                        <div className="search-input-group">
                            {searchType === 'phone' ? (
                                <input
                                    type="tel"
                                    placeholder="Nhập số điện thoại khách hàng"
                                    value={searchValue}
                                    onChange={(e) => setSearchValue(e.target.value)}
                                    className="search-input"
                                />
                            ) : (
                                <input
                                    type="text"
                                    placeholder="Nhập mã sản phẩm hoặc quét QR"
                                    value={searchValue}
                                    onChange={(e) => setSearchValue(e.target.value)}
                                    className="search-input"
                                />
                            )}

                            <button
                                onClick={handleQRScan}
                                className="btn btn-secondary"
                                title="Quét QR Code"
                            >
                                <Scan size={20} />
                            </button>

                            <button
                                onClick={handleWarrantySearch}
                                className="btn btn-primary"
                            >
                                <Search size={20} />
                                Tìm kiếm
                            </button>
                        </div>
                    </div>
                </div>

                {/* Order Management Section */}
                <div className="action-section">
                    <h3>
                        <ShoppingCart size={20} />
                        Quản lý đơn hàng
                    </h3>
                    <div className="action-buttons">
                        <button
                            onClick={handleCreateOrder}
                            className="action-btn primary"
                        >
                            <Plus size={20} />
                            Tạo đơn hàng mới
                        </button>

                        <button
                            onClick={handleViewMyOrders}
                            className="action-btn secondary"
                        >
                            <Eye size={20} />
                            Đơn hàng của tôi
                        </button>
                    </div>
                </div>

                {/* Payment Management Section */}
                <div className="action-section">
                    <h3>
                        <CreditCard size={20} />
                        Quản lý thanh toán
                    </h3>
                    <div className="action-buttons">
                        <button
                            onClick={handleViewMyPayments}
                            className="action-btn secondary"
                        >
                            <FileText size={20} />
                            Thanh toán của tôi
                        </button>

                        <button
                            onClick={() => setShowQRCode(true)}
                            className="action-btn primary"
                        >
                            <QrCode size={20} />
                            Tạo QR thanh toán
                        </button>
                    </div>
                </div>
            </div>

            {/* QR Code Modal */}
            {showQRCode && (
                <div className="modal-overlay" onClick={() => setShowQRCode(false)}>
                    <div className="qr-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="qr-modal-header">
                            <h3>Mã QR Thanh Toán</h3>
                            <button
                                onClick={() => setShowQRCode(false)}
                                className="close-btn"
                            >
                                ×
                            </button>
                        </div>

                        <div className="qr-modal-content">
                            {qrCodeData ? (
                                <>
                                    <img src={qrCodeData} alt="QR Code" className="qr-image" />
                                    <p>Khách hàng có thể quét mã này để thanh toán</p>

                                    <div className="qr-actions">
                                        <button
                                            onClick={printQRCode}
                                            className="btn btn-primary"
                                        >
                                            <FileText size={16} />
                                            In mã QR
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <div className="qr-placeholder">
                                    <QrCode size={64} />
                                    <p>Tạo đơn hàng trước để có mã QR thanh toán</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SaleDashboard;

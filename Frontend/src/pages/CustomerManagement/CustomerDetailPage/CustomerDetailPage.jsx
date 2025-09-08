import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    ArrowLeft, User, Edit, Mail, Phone, MapPin, Calendar,
    TrendingUp, ShoppingBag, Clock
} from "lucide-react";

// Import các component con
import CustomerHistory from "../CustomerDetailModal/CustomerHistory";
import CustomerCare from "../CustomerDetailModal/CustomerCare";
import DigitalWarranty from "../CustomerDetailModal/DigitalWarranty";

import { getCustomer } from "../../../api/CustomerManagement";
import "../../../components/common/CommonStyles.css";
import "./CustomerDetailPage.css";

// Helper functions
const fmtMoney = (amount) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })
        .format(Number(amount || 0));

const fmtDate = (s) => {
    if (!s) return 'Chưa có';
    const d = new Date(s);
    if (isNaN(d.getTime())) return s;
    return d.toLocaleDateString('vi-VN', { year: 'numeric', month: 'long', day: 'numeric' });
};

const toISODate = (s) => {
    if (!s) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(s))) return s;
    const d = new Date(s);
    if (isNaN(d.getTime())) return s;
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const showGender = (g) => {
    const x = String(g || '').toUpperCase();
    if (x === 'NAM' || x === 'MALE') return 'Nam';
    if (x === 'NU' || x === 'FEMALE') return 'Nữ';
    if (x === 'KHAC' || x === 'OTHER') return 'Khác';
    return 'Chưa có';
};

export default function CustomerDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [customer, setCustomer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState("info");

    useEffect(() => {
        if (id) {
            loadCustomer(id);
        }
    }, [id]);

    const loadCustomer = async (customerId) => {
        try {
            console.log("🔄 [CustomerDetail] Loading customer with ID:", customerId);
            setLoading(true);
            setError(null);

            const data = await getCustomer(customerId);
            console.log("✅ [CustomerDetail] Customer data loaded:", data);

            if (!data) {
                throw new Error("Không tìm thấy thông tin khách hàng");
            }

            setCustomer(data);
        } catch (error) {
            console.error("❌ [CustomerDetail] Error loading customer:", error);
            setError(error.message || "Không thể tải thông tin khách hàng");

            // Fallback with mock data for demo purposes
            const mockCustomer = {
                id: customerId,
                fullName: "Le Thi Hoa",
                phone: "0911000004",
                email: "hoa@ex.com",
                fullAddress: "Hai Phong",
                birthDate: "1990-01-15",
                gender: "Nữ",
                tier: "REGULAR",
                totalOrders: 3,
                totalSpent: 2566000,
                lastOrderDate: "2025-09-10",
                note: "Khách hàng thân thiết"
            };

            console.warn("⚠️ [CustomerDetail] Using fallback mock data:", mockCustomer);
            setCustomer(mockCustomer);
        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => {
        navigate("/customers");
    };

    const handleEdit = () => {
        // TODO: Navigate to edit page or open edit modal
        console.log("Edit customer:", customer);
    };

    if (loading) {
        return (
            <div className="customer-detail-page">
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <p>Đang tải thông tin khách hàng...</p>
                </div>
            </div>
        );
    }

    if (!customer) {
        return (
            <div className="customer-detail-page">
                <div className="error-container">
                    <h2>Không tìm thấy khách hàng</h2>
                    {error && (
                        <p className="error-message">
                            <strong>Lỗi:</strong> {error}
                        </p>
                    )}
                    <button onClick={handleBack} className="btn-back">
                        <ArrowLeft size={16} />
                        Quay lại danh sách
                    </button>
                </div>
            </div>
        );
    }

    // Customer data
    const name = customer.fullName || customer.name || 'Chưa có';
    const phone = customer.phone || 'Chưa có';
    const email = customer.email || 'Chưa có';
    const address = customer.fullAddress || customer.address || 'Chưa có';
    const birthDate = customer.birthDate ? toISODate(customer.birthDate) : '';
    const gender = showGender(customer.gender);
    const tier = (customer.tier || 'REGULAR').toUpperCase();
    const totalOrders = Number(customer.totalOrders || 0);
    const totalSpent = Number(customer.totalSpent || 0);
    const lastOrderDate = customer.lastOrderDate || null;

    const tabs = [
        { id: "info", label: "Thông tin chi tiết", icon: User },
        { id: "history", label: "Lịch sử mua hàng", icon: Clock },
        { id: "care", label: "Chăm sóc khách hàng", icon: Mail },
        { id: "warranty", label: "Bảo hành điện tử", icon: ShoppingBag }
    ];

    const renderTabContent = () => {
        switch (activeTab) {
            case "info":
                return (
                    <div className="customer-info-content">
                        {/* Liên hệ + cá nhân */}
                        <div className="info-sections">
                            <div className="info-section">
                                <h3>Thông tin liên hệ</h3>
                                <div className="info-list">
                                    <div className="info-item">
                                        <Mail className="info-icon" />
                                        <div>
                                            <p className="info-label">Email</p>
                                            <p className="info-value">{email}</p>
                                        </div>
                                    </div>
                                    <div className="info-item">
                                        <Phone className="info-icon" />
                                        <div>
                                            <p className="info-label">Số điện thoại</p>
                                            <p className="info-value">{phone}</p>
                                        </div>
                                    </div>
                                    <div className="info-item">
                                        <MapPin className="info-icon" />
                                        <div>
                                            <p className="info-label">Địa chỉ</p>
                                            <p className="info-value">{address}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="info-section">
                                <h3>Thông tin cá nhân</h3>
                                <div className="info-list">
                                    <div className="info-item">
                                        <Calendar className="info-icon" />
                                        <div>
                                            <p className="info-label">Ngày sinh</p>
                                            <p className="info-value">{birthDate ? fmtDate(birthDate) : "Chưa có"}</p>
                                        </div>
                                    </div>
                                    <div className="info-item">
                                        <User className="info-icon" />
                                        <div>
                                            <p className="info-label">Giới tính</p>
                                            <p className="info-value">{gender}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Thống kê */}
                        <div className="stats-section">
                            <h3>Thống kê mua hàng</h3>
                            <div className="stats-grid">
                                <div className="stat-card blue">
                                    <div className="stat-icon">
                                        <ShoppingBag />
                                    </div>
                                    <div className="stat-content">
                                        <p className="stat-label">Tổng đơn hàng</p>
                                        <p className="stat-value">{totalOrders}</p>
                                    </div>
                                </div>

                                <div className="stat-card green">
                                    <div className="stat-icon">
                                        <TrendingUp />
                                    </div>
                                    <div className="stat-content">
                                        <p className="stat-label">Tổng chi tiêu</p>
                                        <p className="stat-value">{fmtMoney(totalSpent)}</p>
                                    </div>
                                </div>

                                <div className="stat-card purple">
                                    <div className="stat-icon">
                                        <TrendingUp />
                                    </div>
                                    <div className="stat-content">
                                        <p className="stat-label">Chi tiêu trung bình</p>
                                        <p className="stat-value">{fmtMoney(totalOrders > 0 ? totalSpent / totalOrders : 0)}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Lần mua cuối */}
                        {lastOrderDate && (
                            <div className="activity-section">
                                <h3>Hoạt động gần đây</h3>
                                <div className="activity-card">
                                    <Clock className="activity-icon" />
                                    <div>
                                        <p className="activity-label">Lần mua cuối</p>
                                        <p className="activity-value">{fmtDate(lastOrderDate)}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Ghi chú */}
                        {customer.note && (
                            <div className="note-section">
                                <h3>Ghi chú</h3>
                                <div className="note-content">
                                    <p>{customer.note}</p>
                                </div>
                            </div>
                        )}
                    </div>
                );
            case "history":
                return <CustomerHistory customerId={customer.id} />;
            case "care":
                return <CustomerCare customerId={customer.id} />;
            case "warranty":
                return <DigitalWarranty customerId={customer.id} />;
            default:
                return <div>Chọn tab để xem thông tin</div>;
        }
    };

    return (
        <div className="customer-detail-page">
            {/* Error/Status Banner */}
            {error && (
                <div className="status-banner warning">
                    <div className="banner-content">
                        <strong>⚠️ Lưu ý:</strong> Không thể kết nối đến API. Đang hiển thị dữ liệu mẫu.
                        <button
                            onClick={() => loadCustomer(id)}
                            className="retry-btn"
                        >
                            Thử lại
                        </button>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="page-header">
                <div className="header-controls">
                    <button onClick={handleBack} className="btn-back">
                        <ArrowLeft size={20} />
                        Quay lại
                    </button>
                    <button onClick={handleEdit} className="btn-edit">
                        <Edit size={20} />
                        Chỉnh sửa
                    </button>
                </div>

                <div className="customer-header-info">
                    <div className="customer-avatar">
                        <User size={40} />
                    </div>
                    <div className="customer-basic">
                        <h1 className="customer-name">{name}</h1>
                        <span className={`tier-badge ${tier === 'VIP' ? 'vip' : 'regular'}`}>
                            Hạng: {tier === 'VIP' ? 'VIP' : 'Thường'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Navigation tabs */}
            <div className="tabs-container">
                <div className="tabs-nav">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
                        >
                            <tab.icon size={16} />
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content */}
            <div className="tab-content">
                {renderTabContent()}
            </div>
        </div>
    );
}

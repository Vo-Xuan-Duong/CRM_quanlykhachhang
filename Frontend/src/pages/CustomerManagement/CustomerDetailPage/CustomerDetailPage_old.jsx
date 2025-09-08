import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  ArrowLeft, User, Edit, Mail, Phone, MapPin, Calendar, 
  Star, TrendingUp, ShoppingBag, Clock, DollarSign 
} from "lucide-react";

// Import các component con
import CustomerHistory from "../CustomerDetailModal/CustomerHistory";
import CustomerCare from "../CustomerDetailModal/CustomerCare";
import CustomerLoyalty from "../CustomerDetailModal/CustomerLoyalty";
import DigitalWarranty from "../CustomerDetailModal/DigitalWarranty";

import { getCustomer } from "../../../api/customerManagement";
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
    const [activeTab, setActiveTab] = useState("info");

    useEffect(() => {
        if (id) {
            loadCustomer(id);
        }
    }, [id]);

    const loadCustomer = async (customerId) => {
        try {
            setLoading(true);
            const data = await getCustomer(customerId);
            setCustomer(data);
        } catch (error) {
            console.error("Error loading customer:", error);
            alert("Không thể tải thông tin khách hàng");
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
        { id: "info", label: "Thông tin cơ bản", icon: User },
        { id: "history", label: "Lịch sử giao dịch", icon: Clock },
        { id: "loyalty", label: "Tích điểm & Hạng", icon: Package },
        { id: "care", label: "Chăm sóc khách hàng", icon: Mail },
        { id: "warranty", label: "Bảo hành điện tử", icon: Package }
    ];

    const renderTabContent = () => {
        switch (activeTab) {
            case "info":
                return (
                    <div className="info-section">
                        <div className="info-grid">
                            <div className="info-card">
                                <div className="info-icon">
                                    <Mail size={20} />
                                </div>
                                <div className="info-content">
                                    <label>Email</label>
                                    <span>{email}</span>
                                </div>
                            </div>
                            <div className="info-card">
                                <div className="info-icon">
                                    <Phone size={20} />
                                </div>
                                <div className="info-content">
                                    <label>Số điện thoại</label>
                                    <span>{phone}</span>
                                </div>
                            </div>
                            <div className="info-card">
                                <div className="info-icon">
                                    <MapPin size={20} />
                                </div>
                                <div className="info-content">
                                    <label>Địa chỉ</label>
                                    <span>{address}</span>
                                </div>
                            </div>
                            <div className="info-card">
                                <div className="info-icon">
                                    <DollarSign size={20} />
                                </div>
                                <div className="info-content">
                                    <label>Tổng chi tiêu</label>
                                    <span className="amount">{formatCurrency(totalSpent)}</span>
                                </div>
                            </div>
                            <div className="info-card">
                                <div className="info-icon">
                                    <Package size={20} />
                                </div>
                                <div className="info-content">
                                    <label>Số đơn hàng</label>
                                    <span>{totalOrders} đơn</span>
                                </div>
                            </div>
                            <div className="info-card">
                                <div className="info-icon">
                                    <Calendar size={20} />
                                </div>
                                <div className="info-content">
                                    <label>Đơn hàng cuối</label>
                                    <span>{lastOrderDate || "Chưa có"}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case "history":
                return <CustomerHistory customerId={customer.id} />;
            case "loyalty":
                return <CustomerLoyalty customerId={customer.id} />;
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
            {/* Header */}
            <div className="page-header">
                <div className="header-top">
                    <button onClick={handleBack} className="btn-back">
                        <ArrowLeft size={16} />
                        Quay lại
                    </button>
                    <div className="header-actions">
                        <button onClick={handleEdit} className="btn-edit">
                            <Edit size={16} />
                            Chỉnh sửa
                        </button>
                    </div>
                </div>

                <div className="customer-header">
                    <div className="customer-avatar">
                        <User size={32} />
                    </div>
                    <div className="customer-info">
                        <h1 className="customer-name">{name}</h1>
                        <div className="customer-meta">
                            <span className={`tier-badge ${tier.toLowerCase()}`}>
                                {tier === 'VIP' ? 'VIP' : 'Thường'}
                            </span>
                            <span className="customer-id">ID: {customer.id}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="page-content">
                {/* Tabs Navigation */}
                <div className="tabs-container">
                    <div className="tabs-nav">
                        {tabs.map((tab) => {
                            const IconComponent = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    className={`tab-button ${activeTab === tab.id ? "active" : ""}`}
                                    onClick={() => setActiveTab(tab.id)}
                                >
                                    <IconComponent size={16} />
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Tab Content */}
                <div className="tab-content">
                    {renderTabContent()}
                </div>
            </div>
        </div>
    );
}

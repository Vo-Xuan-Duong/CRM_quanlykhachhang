import React, { useState } from "react";
import { X, User, Edit, Mail, Phone, MapPin, Calendar, DollarSign, Package, Clock } from "lucide-react";
import "./CustomerDetailModal.css";

// Import các component con
import CustomerHistory from "./CustomerHistory";
import CustomerCare from "./CustomerCare";
import CustomerLoyalty from "./CustomerLoyalty";
import DigitalWarranty from "./DigitalWarranty";

export default function CustomerDetailModal({ customer, onClose, onEdit }) {
    const [activeTab, setActiveTab] = useState("info");

    if (!customer) return null;

    const name = customer.fullName || customer.name || "Không xác định";
    const email = customer.email || "Chưa có email";
    const phone = customer.phone || "Chưa có SĐT";
    const address = customer.address || "Chưa có địa chỉ";
    const tier = customer.tier || "BRONZE";
    const totalSpent = customer.totalSpent || 0;
    const totalOrders = customer.totalOrders || 0;
    const lastOrderDate = customer.lastOrderDate || null;

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND"
        }).format(amount);
    };

    const tabs = [
        { id: "info", label: "Thông tin", icon: User },
        { id: "history", label: "Lịch sử", icon: Clock },
        { id: "loyalty", label: "Tích điểm", icon: Package },
        { id: "care", label: "Chăm sóc", icon: Mail },
        { id: "warranty", label: "Bảo hành", icon: Package }
    ];

    const renderTabContent = () => {
        switch (activeTab) {
            case "info":
                return (
                    <div className="info-grid">
                        <div className="info-item">
                            <Mail className="info-icon" />
                            <div className="info-content">
                                <strong>Email</strong>
                                <span>{email}</span>
                            </div>
                        </div>
                        <div className="info-item">
                            <Phone className="info-icon" />
                            <div className="info-content">
                                <strong>Số điện thoại</strong>
                                <span>{phone}</span>
                            </div>
                        </div>
                        <div className="info-item">
                            <MapPin className="info-icon" />
                            <div className="info-content">
                                <strong>Địa chỉ</strong>
                                <span>{address}</span>
                            </div>
                        </div>
                        <div className="info-item">
                            <DollarSign className="info-icon" />
                            <div className="info-content">
                                <strong>Tổng chi tiêu</strong>
                                <span>{formatCurrency(totalSpent)}</span>
                            </div>
                        </div>
                        <div className="info-item">
                            <Package className="info-icon" />
                            <div className="info-content">
                                <strong>Số đơn hàng</strong>
                                <span>{totalOrders} đơn</span>
                            </div>
                        </div>
                        <div className="info-item">
                            <Calendar className="info-icon" />
                            <div className="info-content">
                                <strong>Đơn hàng cuối</strong>
                                <span>{lastOrderDate || "Chưa có"}</span>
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
        <div className="modal-overlay">
            <div className="modal-content">
                {/* Header */}
                <div className="modal-header">
                    <div className="header-left">
                        <div className="avatar-circle">
                            <User />
                        </div>
                        <div>
                            <h2 className="customer-name">{name}</h2>
                            <span className="tier-badge">
                                Hạng: {tier === 'VIP' ? 'VIP' : 'Thường'}
                            </span>
                        </div>
                    </div>
                    <div className="header-actions">
                        <button onClick={() => onEdit?.(customer)} className="btn-edit">
                            <Edit />
                            Chỉnh sửa
                        </button>
                        <button onClick={onClose} className="btn-close">
                            <X />
                        </button>
                    </div>
                </div>

                {/* Tabs */}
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
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                    <div className="tab-content">
                        {renderTabContent()}
                    </div>
                </div>

                {/* Footer */}
                <div className="modal-footer">
                    <button onClick={onClose} className="btn-secondary">
                        Đóng
                    </button>
                    <button onClick={() => onEdit?.(customer)} className="btn-primary">
                        <Edit />
                        Chỉnh sửa thông tin
                    </button>
                </div>
            </div>
        </div>
    );
}

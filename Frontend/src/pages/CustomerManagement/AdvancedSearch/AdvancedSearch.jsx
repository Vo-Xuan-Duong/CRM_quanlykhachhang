import React, { useState, useEffect } from "react";
import { Search, Filter, X, Calendar, MapPin, Users, Star } from "lucide-react";
import "./AdvancedSearch.css";

// API giả định - bạn sẽ thay thế bằng API thực tế
async function searchCustomers(filters) {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));

    return {
        customers: [
            {
                id: 1,
                fullName: "Nguyễn Văn A",
                phone: "0987654321",
                email: "a@email.com",
                address: "TP.HCM",
                tier: "VIP",
                totalOrders: 15,
                totalSpent: 50000000,
                lastOrderDate: "2024-08-30",
                registrationDate: "2023-01-15"
            },
            {
                id: 2,
                fullName: "Trần Thị B",
                phone: "0123456789",
                email: "b@email.com",
                address: "Hà Nội",
                tier: "REGULAR",
                totalOrders: 5,
                totalSpent: 12000000,
                lastOrderDate: "2024-08-15",
                registrationDate: "2024-03-20"
            }
        ],
        total: 2,
        summary: {
            totalCustomers: 2,
            totalRevenue: 62000000,
            averageOrderValue: 3100000,
            vipCustomers: 1
        }
    };
}

export default function AdvancedSearch({ onSelectCustomer }) {
    const [filters, setFilters] = useState({
        keyword: "",
        city: "",
        tier: "",
        minOrders: "",
        maxOrders: "",
        minSpent: "",
        maxSpent: "",
        registrationFrom: "",
        registrationTo: "",
        lastOrderFrom: "",
        lastOrderTo: "",
        hasEmail: "",
        hasPhone: ""
    });

    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [showFilters, setShowFilters] = useState(false);

    const handleSearch = async () => {
        setLoading(true);
        try {
            const data = await searchCustomers(filters);
            setResults(data);
        } catch (error) {
            alert("Tìm kiếm thất bại!");
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const clearFilters = () => {
        setFilters({
            keyword: "",
            city: "",
            tier: "",
            minOrders: "",
            maxOrders: "",
            minSpent: "",
            maxSpent: "",
            registrationFrom: "",
            registrationTo: "",
            lastOrderFrom: "",
            lastOrderTo: "",
            hasEmail: "",
            hasPhone: ""
        });
        setResults(null);
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(amount);
    };

    const exportResults = () => {
        if (!results?.customers.length) return;

        const headers = ["Tên", "SĐT", "Email", "Địa chỉ", "Hạng", "Số đơn", "Tổng chi tiêu"];
        const rows = results.customers.map(c => [
            c.fullName, c.phone, c.email, c.address, c.tier, c.totalOrders, c.totalSpent
        ]);

        const csv = [headers, ...rows].map(row =>
            row.map(cell => `"${cell}"`).join(",")
        ).join("\n");

        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "advanced_search_results.csv";
        link.click();
    };

    useEffect(() => {
        // Auto search when filters change (debounced)
        const timer = setTimeout(() => {
            if (Object.values(filters).some(v => v !== "")) {
                handleSearch();
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [filters]);

    return (
        <div className="advanced-search">
            <div className="search-header">
                <h3>Tìm kiếm nâng cao</h3>
                <button
                    className="filter-toggle"
                    onClick={() => setShowFilters(!showFilters)}
                >
                    <Filter size={16} />
                    {showFilters ? "Ẩn bộ lọc" : "Hiện bộ lọc"}
                </button>
            </div>

            {/* Tìm kiếm cơ bản */}
            <div className="basic-search">
                <div className="search-input">
                    <Search size={20} />
                    <input
                        type="text"
                        placeholder="Tìm theo tên, SĐT, email..."
                        value={filters.keyword}
                        onChange={(e) => handleFilterChange("keyword", e.target.value)}
                    />
                </div>
                <button className="search-btn" onClick={handleSearch} disabled={loading}>
                    {loading ? "Đang tìm..." : "Tìm kiếm"}
                </button>
            </div>

            {/* Bộ lọc nâng cao */}
            {showFilters && (
                <div className="advanced-filters">
                    <div className="filter-group">
                        <label>Địa điểm</label>
                        <div className="filter-row">
                            <select
                                value={filters.city}
                                onChange={(e) => handleFilterChange("city", e.target.value)}
                            >
                                <option value="">Tất cả thành phố</option>
                                <option value="TP.HCM">TP.HCM</option>
                                <option value="Hà Nội">Hà Nội</option>
                                <option value="Đà Nẵng">Đà Nẵng</option>
                                <option value="Cần Thơ">Cần Thơ</option>
                            </select>
                        </div>
                    </div>

                    <div className="filter-group">
                        <label>Hạng khách hàng</label>
                        <div className="filter-row">
                            <select
                                value={filters.tier}
                                onChange={(e) => handleFilterChange("tier", e.target.value)}
                            >
                                <option value="">Tất cả hạng</option>
                                <option value="VIP">VIP</option>
                                <option value="GOLD">Vàng</option>
                                <option value="SILVER">Bạc</option>
                                <option value="REGULAR">Thường</option>
                            </select>
                        </div>
                    </div>

                    <div className="filter-group">
                        <label>Số đơn hàng</label>
                        <div className="filter-row">
                            <input
                                type="number"
                                placeholder="Từ"
                                value={filters.minOrders}
                                onChange={(e) => handleFilterChange("minOrders", e.target.value)}
                            />
                            <span>đến</span>
                            <input
                                type="number"
                                placeholder="Đến"
                                value={filters.maxOrders}
                                onChange={(e) => handleFilterChange("maxOrders", e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="filter-group">
                        <label>Tổng chi tiêu (VNĐ)</label>
                        <div className="filter-row">
                            <input
                                type="number"
                                placeholder="Từ"
                                value={filters.minSpent}
                                onChange={(e) => handleFilterChange("minSpent", e.target.value)}
                            />
                            <span>đến</span>
                            <input
                                type="number"
                                placeholder="Đến"
                                value={filters.maxSpent}
                                onChange={(e) => handleFilterChange("maxSpent", e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="filter-group">
                        <label>Ngày đăng ký</label>
                        <div className="filter-row">
                            <input
                                type="date"
                                value={filters.registrationFrom}
                                onChange={(e) => handleFilterChange("registrationFrom", e.target.value)}
                            />
                            <span>đến</span>
                            <input
                                type="date"
                                value={filters.registrationTo}
                                onChange={(e) => handleFilterChange("registrationTo", e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="filter-group">
                        <label>Lần mua cuối</label>
                        <div className="filter-row">
                            <input
                                type="date"
                                value={filters.lastOrderFrom}
                                onChange={(e) => handleFilterChange("lastOrderFrom", e.target.value)}
                            />
                            <span>đến</span>
                            <input
                                type="date"
                                value={filters.lastOrderTo}
                                onChange={(e) => handleFilterChange("lastOrderTo", e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="filter-group">
                        <label>Thông tin liên hệ</label>
                        <div className="filter-row">
                            <select
                                value={filters.hasEmail}
                                onChange={(e) => handleFilterChange("hasEmail", e.target.value)}
                            >
                                <option value="">Email</option>
                                <option value="true">Có email</option>
                                <option value="false">Không có email</option>
                            </select>
                            <select
                                value={filters.hasPhone}
                                onChange={(e) => handleFilterChange("hasPhone", e.target.value)}
                            >
                                <option value="">SĐT</option>
                                <option value="true">Có SĐT</option>
                                <option value="false">Không có SĐT</option>
                            </select>
                        </div>
                    </div>

                    <div className="filter-actions">
                        <button className="clear-btn" onClick={clearFilters}>
                            <X size={16} />
                            Xóa bộ lọc
                        </button>
                    </div>
                </div>
            )}

            {/* Kết quả tìm kiếm */}
            {results && (
                <div className="search-results">
                    <div className="results-header">
                        <div className="results-summary">
                            <h4>Kết quả tìm kiếm ({results.total} khách hàng)</h4>
                            <div className="summary-stats">
                                <span>Tổng doanh thu: {formatCurrency(results.summary.totalRevenue)}</span>
                                <span>AOV: {formatCurrency(results.summary.averageOrderValue)}</span>
                                <span>VIP: {results.summary.vipCustomers}</span>
                            </div>
                        </div>
                        <button className="export-btn" onClick={exportResults}>
                            Xuất Excel
                        </button>
                    </div>

                    <div className="results-table">
                        <table>
                            <thead>
                                <tr>
                                    <th>Khách hàng</th>
                                    <th>Liên hệ</th>
                                    <th>Địa chỉ</th>
                                    <th>Hạng</th>
                                    <th>Đơn hàng</th>
                                    <th>Chi tiêu</th>
                                    <th>Hoạt động cuối</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {results.customers.map((customer) => (
                                    <tr key={customer.id}>
                                        <td>
                                            <div className="customer-info">
                                                <div className="customer-name">{customer.fullName}</div>
                                                <div className="customer-id">ID: {customer.id}</div>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="contact-info">
                                                <div>{customer.phone}</div>
                                                <div className="email">{customer.email}</div>
                                            </div>
                                        </td>
                                        <td>{customer.address}</td>
                                        <td>
                                            <span className={`tier-badge ${customer.tier.toLowerCase()}`}>
                                                {customer.tier === "VIP" && <Star size={12} />}
                                                {customer.tier}
                                            </span>
                                        </td>
                                        <td>{customer.totalOrders}</td>
                                        <td>{formatCurrency(customer.totalSpent)}</td>
                                        <td>{customer.lastOrderDate}</td>
                                        <td>
                                            <button
                                                className="select-btn"
                                                onClick={() => onSelectCustomer?.(customer)}
                                            >
                                                Chọn
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}

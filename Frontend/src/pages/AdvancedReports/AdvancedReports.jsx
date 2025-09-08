import React, { useState, useEffect } from "react";
import { getBrandPerformance } from "../../api/statistics";
import { BarChart3, PieChart, TrendingUp, Users, DollarSign, Calendar, Download, Filter } from "lucide-react";
import "./AdvancedReports.css";

// API giả định - bạn sẽ thay thế bằng API thực tế
async function getReportData(filters) {
    return {
        summary: {
            totalCustomers: 1247,
            newCustomers: 89,
            totalRevenue: 1250000000,
            averageOrderValue: 2500000,
            customerRetention: 75.5,
            repeatCustomers: 312
        },
        salesTrend: [
            { month: "T1", revenue: 180000000, customers: 95 },
            { month: "T2", revenue: 220000000, customers: 120 },
            { month: "T3", revenue: 250000000, customers: 135 },
            { month: "T4", revenue: 190000000, customers: 98 },
            { month: "T5", revenue: 280000000, customers: 156 },
            { month: "T6", revenue: 310000000, customers: 178 }
        ],
        customerSegmentation: [
            { segment: "VIP", count: 45, revenue: 450000000, percentage: 36 },
            { segment: "Thường xuyên", count: 120, revenue: 360000000, percentage: 28.8 },
            { segment: "Thỉnh thoảng", count: 280, revenue: 280000000, percentage: 22.4 },
            { segment: "Mới", count: 802, revenue: 160000000, percentage: 12.8 }
        ],
        topProducts: [
            { name: "iPhone 15 Pro", sales: 45, revenue: 1440000000 },
            { name: "Samsung Galaxy S24", sales: 32, revenue: 800000000 },
            { name: "AirPods Pro", sales: 78, revenue: 468000000 },
            { name: "iPad Air", sales: 28, revenue: 560000000 }
        ],
        locationStats: [
            { city: "TP.HCM", customers: 456, revenue: 570000000 },
            { city: "Hà Nội", customers: 312, revenue: 390000000 },
            { city: "Đà Nẵng", customers: 189, revenue: 180000000 },
            { city: "Cần Thơ", customers: 123, revenue: 110000000 }
        ]
    };
}

export default function AdvancedReports() {
    const [reportData, setReportData] = useState(null);
    const [brandStats, setBrandStats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState("6months");
    const [activeChart, setActiveChart] = useState("revenue");

    useEffect(() => {
        setLoading(true);
        Promise.all([
            getReportData({ dateRange }),
            getBrandPerformance()
        ]).then(([data, brandData]) => {
            setReportData(data);
            setBrandStats(brandData);
            setLoading(false);
        });
    }, [dateRange]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const exportReport = () => {
        // TODO: Xuất báo cáo Excel/PDF
        alert("Xuất báo cáo thành công!");
    };

    if (loading) return <div>Đang tải báo cáo...</div>;

    return (
        <div className="advanced-reports">
            <div className="reports-header">
                <h2>Báo cáo nâng cao</h2>

                <div className="reports-controls">
                    <select value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
                        <option value="1month">1 tháng</option>
                        <option value="3months">3 tháng</option>
                        <option value="6months">6 tháng</option>
                        <option value="1year">1 năm</option>
                    </select>

                    <button className="export-btn" onClick={exportReport}>
                        <Download size={16} />
                        Xuất báo cáo
                    </button>
                </div>
            </div>

            {/* Tổng quan */}
            <div className="summary-cards">
                <div className="summary-card">
                    <div className="card-icon customers">
                        <Users size={24} />
                    </div>
                    <div className="card-content">
                        <div className="card-value">{reportData.summary.totalCustomers.toLocaleString()}</div>
                        <div className="card-label">Tổng khách hàng</div>
                        <div className="card-trend">+{reportData.summary.newCustomers} khách mới</div>
                    </div>
                </div>

                <div className="summary-card">
                    <div className="card-icon revenue">
                        <DollarSign size={24} />
                    </div>
                    <div className="card-content">
                        <div className="card-value">{formatCurrency(reportData.summary.totalRevenue)}</div>
                        <div className="card-label">Tổng doanh thu</div>
                        <div className="card-trend">AOV: {formatCurrency(reportData.summary.averageOrderValue)}</div>
                    </div>
                </div>

                <div className="summary-card">
                    <div className="card-icon retention">
                        <TrendingUp size={24} />
                    </div>
                    <div className="card-content">
                        <div className="card-value">{reportData.summary.customerRetention}%</div>
                        <div className="card-label">Tỷ lệ giữ chân</div>
                        <div className="card-trend">{reportData.summary.repeatCustomers} khách quay lại</div>
                    </div>
                </div>
            </div>

            {/* Biểu đồ xu hướng */}
            <div className="chart-section">
                <div className="chart-header">
                    <h3>Xu hướng theo thời gian</h3>
                    <div className="chart-tabs">
                        <button
                            className={activeChart === "revenue" ? "active" : ""}
                            onClick={() => setActiveChart("revenue")}
                        >
                            Doanh thu
                        </button>
                        <button
                            className={activeChart === "customers" ? "active" : ""}
                            onClick={() => setActiveChart("customers")}
                        >
                            Khách hàng
                        </button>
                    </div>
                </div>

                <div className="chart-container">
                    <div className="simple-chart">
                        {reportData.salesTrend.map((item, index) => {
                            const value = activeChart === "revenue" ? item.revenue : item.customers;
                            const maxValue = Math.max(...reportData.salesTrend.map(i =>
                                activeChart === "revenue" ? i.revenue : i.customers
                            ));
                            const height = (value / maxValue) * 200;

                            return (
                                <div key={index} className="chart-bar">
                                    <div className="bar-value">
                                        {activeChart === "revenue"
                                            ? formatCurrency(value)
                                            : value.toLocaleString()
                                        }
                                    </div>
                                    <div
                                        className="bar"
                                        style={{ height: `${height}px` }}
                                    ></div>
                                    <div className="bar-label">{item.month}</div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Phân khúc khách hàng */}
            <div className="segmentation-section">
                <h3>Phân khúc khách hàng</h3>
                <div className="segmentation-grid">
                    {reportData.customerSegmentation.map((segment, index) => (
                        <div key={index} className="segment-card">
                            <div className="segment-header">
                                <h4>{segment.segment}</h4>
                                <div className="segment-percentage">{segment.percentage}%</div>
                            </div>
                            <div className="segment-stats">
                                <div className="stat">
                                    <span className="stat-label">Số lượng:</span>
                                    <span className="stat-value">{segment.count}</span>
                                </div>
                                <div className="stat">
                                    <span className="stat-label">Doanh thu:</span>
                                    <span className="stat-value">{formatCurrency(segment.revenue)}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Top sản phẩm và địa điểm */}
            <div className="bottom-section">
                <div className="top-products">
                    <h3>Sản phẩm bán chạy</h3>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Sản phẩm</th>
                                <th>Số lượng</th>
                                <th>Doanh thu</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reportData.topProducts.map((product, index) => (
                                <tr key={index}>
                                    <td>{product.name}</td>
                                    <td>{product.sales}</td>
                                    <td>{formatCurrency(product.revenue)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="brand-performance">
                    <h3>Hiệu suất theo thương hiệu</h3>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Thương hiệu</th>
                                <th>Sản phẩm</th>
                                <th>SKU</th>
                                <th>Đã bán</th>
                                <th>Doanh thu</th>
                                <th>Giá TB</th>
                                <th>Thị phần</th>
                                <th>Đang bán</th>
                                <th>Ngừng bán</th>
                            </tr>
                        </thead>
                        <tbody>
                            {brandStats.map((brand, idx) => (
                                <tr key={brand.brandId || idx}>
                                    <td>{brand.brandName}</td>
                                    <td>{brand.productCount}</td>
                                    <td>{brand.skuCount}</td>
                                    <td>{brand.totalSold}</td>
                                    <td>{formatCurrency(brand.totalRevenue)}</td>
                                    <td>{formatCurrency(brand.averagePrice)}</td>
                                    <td>{(brand.marketShare * 100).toFixed(1)}%</td>
                                    <td>{brand.activeProducts}</td>
                                    <td>{brand.inactiveProducts}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="location-stats">
                    <h3>Thống kê theo khu vực</h3>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Khu vực</th>
                                <th>Khách hàng</th>
                                <th>Doanh thu</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reportData.locationStats.map((location, index) => (
                                <tr key={index}>
                                    <td>{location.city}</td>
                                    <td>{location.customers}</td>
                                    <td>{formatCurrency(location.revenue)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

import React, { useState, useEffect, useMemo } from "react";
import {
    ShoppingCart,
    Plus,
    Search,
    Filter,
    Eye,
    Edit,
    Trash2,
    Check,
    Clock,
    DollarSign,
    User,
    X,
    Package,
    Phone,
    Mail
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom"; // Add useLocation
import {
    listOrders,
    getMyOrders,
    confirmOrder,
    cancelOrder,
    ORDER_STATUS,
    PAYMENT_STATUS
} from "../../api/OrderManagement";
import { usePermissions } from "../../utils/PermissionGuard";
import { getUserRole, ROLES } from "../../utils/permissions";
import "../../components/common/CommonStyles.css";
import "./OrderManagement.css";

// ===== HELPER FUNCTIONS =====
const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND"
    }).format(amount || 0);
};

const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("vi-VN");
};

const getStatusBadge = (status) => {
    const statusConfig = {
        [ORDER_STATUS.PENDING]: { label: "Chờ xử lý", className: "status-pending" },
        [ORDER_STATUS.CONFIRMED]: { label: "Đã xác nhận", className: "status-confirmed" },
        [ORDER_STATUS.PROCESSING]: { label: "Đang xử lý", className: "status-processing" },
        [ORDER_STATUS.SHIPPED]: { label: "Đã gửi", className: "status-shipped" },
        [ORDER_STATUS.DELIVERED]: { label: "Đã giao", className: "status-delivered" },
        [ORDER_STATUS.CANCELLED]: { label: "Đã hủy", className: "status-cancelled" }
    };

    const config = statusConfig[status] || { label: status, className: "status-default" };
    return <span className={`status-badge ${config.className}`}>{config.label}</span>;
};

const getPaymentStatusBadge = (status) => {
    const statusConfig = {
        [PAYMENT_STATUS.UNPAID]: { label: "Chưa thanh toán", className: "payment-unpaid" },
        [PAYMENT_STATUS.PARTIALLY_PAID]: { label: "Thanh toán một phần", className: "payment-partial" },
        [PAYMENT_STATUS.PAID]: { label: "Đã thanh toán", className: "payment-paid" },
        [PAYMENT_STATUS.REFUNDED]: { label: "Đã hoàn tiền", className: "payment-refunded" }
    };

    const config = statusConfig[status] || { label: status, className: "payment-default" };
    return <span className={`payment-badge ${config.className}`}>{config.label}</span>;
};

// ===== MAIN COMPONENT =====
export default function OrderManagement() {
    const navigate = useNavigate();
    const location = useLocation(); // Add location hook
    const userRole = getUserRole();
    const permissions = usePermissions();

    // Check for filter parameter
    const isMyOrders = useMemo(() => {
        const searchParams = new URLSearchParams(location.search);
        return searchParams.get('filter') === 'my';
    }, [location.search]);

    // State management
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);

    // Modal states
    const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);
    const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);

    // Pagination & Filtering
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [itemsPerPage] = useState(10);

    // Search & Filter
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [paymentFilter, setPaymentFilter] = useState("all");
    const [dateFilter, setDateFilter] = useState("all"); // today, week, month, all

    // Stats
    const [stats, setStats] = useState({
        pendingOrders: 0,
        completedOrders: 0,
        totalRevenue: 0
    });

    // ===== DATA FETCHING =====
    const loadOrders = async () => {
        setLoading(true);

        try {
            const filters = {
                page: currentPage,
                size: itemsPerPage,
            };

            // Add filters
            if (statusFilter !== "all") filters.status = statusFilter;
            if (paymentFilter !== "all") filters.paymentStatus = paymentFilter;
            if (searchTerm.trim()) filters.search = searchTerm.trim();

            // Determine which API to call based on filter parameter or user role
            const response = isMyOrders || userRole === ROLES.SALE
                ? await getMyOrders(filters)
                : await listOrders(filters);

            setOrders(response.content || []);
            setTotalPages(response.totalPages || 1);
            setTotalItems(response.totalElements || 0);

            // Calculate stats from current page data
            const currentPageStats = {
                pendingOrders: response.content?.filter(o => o.status === ORDER_STATUS.PENDING).length || 0,
                completedOrders: response.content?.filter(o => o.status === ORDER_STATUS.DELIVERED).length || 0,
                totalRevenue: response.content?.reduce((sum, o) => sum + (o.totalAmount || 0), 0) || 0
            };
            setStats(currentPageStats);

        } catch (err) {
            console.error("Error loading orders:", err);
        } finally {
            setLoading(false);
        }
    };

    // Load data when component mounts or filters change
    useEffect(() => {
        loadOrders();
    }, [currentPage, statusFilter, paymentFilter, searchTerm, isMyOrders]);

    // ===== ACTION HANDLERS =====
    const handleCreateOrder = () => {
        navigate("/orders/create");
    };

    const handleViewOrder = (order) => {
        console.log('Viewing order:', order);
        setSelectedOrderDetails(order);
        setShowOrderDetailsModal(true);
    };

    const handleCloseOrderDetails = () => {
        setShowOrderDetailsModal(false);
        setSelectedOrderDetails(null);
    };

    const handleEditOrder = (order) => {
        if (order.status !== ORDER_STATUS.PENDING) {
            alert("Chỉ có thể sửa đơn hàng ở trạng thái chờ xử lý");
            return;
        }
        navigate(`/orders/${order.id}/edit`);
    };

    const handleConfirmOrder = async (orderId) => {
        if (!window.confirm("Xác nhận đơn hàng này?")) return;

        try {
            await confirmOrder(orderId);
            await loadOrders();
            alert("Đã xác nhận đơn hàng thành công!");
        } catch (err) {
            alert(err.message || "Không thể xác nhận đơn hàng");
        }
    };

    const handleCancelOrder = async (orderId) => {
        const reason = prompt("Lý do hủy đơn hàng:");
        if (!reason) return;

        try {
            await cancelOrder(orderId, reason);
            await loadOrders();
            alert("Đã hủy đơn hàng thành công!");
        } catch (err) {
            alert(err.message || "Không thể hủy đơn hàng");
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setCurrentPage(1); // Reset to first page
        // loadOrders will be triggered by useEffect
    };

    // ===== RENDER =====
    return (
        <div className="order-management">
            {/* Header */}
            <div className="page-header">
                <div className="header-content">
                    <div className="header-text">
                        <h1 className="page-title">
                            <ShoppingCart className="title-icon" />
                            Quản lý đơn hàng
                            {isMyOrders && <span className="header-badge"> - Của tôi</span>}
                        </h1>
                        <p className="page-description">
                            {isMyOrders || userRole === ROLES.SALE
                                ? "Quản lý đơn hàng của bạn"
                                : "Quản lý tất cả đơn hàng trong hệ thống"
                            }
                        </p>
                    </div>

                    {/* permissions.canCreateOrder && */ (
                        <button
                            onClick={handleCreateOrder}
                            className="btn btn-primary"
                        >
                            <Plus size={20} />
                            Tạo đơn hàng mới
                        </button>
                    )}
                </div>
            </div>

            {/* Search & Filters */}
            <div className="search-filter-section">
                <div className="search-filter-container">
                    <form onSubmit={handleSearch} className="search-form">
                        <div className="search-input-wrapper">
                            <div className="search-input-group">
                                <Search className="search-icon" size={18} />
                                <input
                                    type="text"
                                    placeholder="Tìm kiếm đơn hàng theo mã đơn, tên khách hàng, số điện thoại..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="search-input"
                                />
                                {searchTerm && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchTerm("")}
                                        className="clear-search-btn"
                                    >
                                        ×
                                    </button>
                                )}
                            </div>
                            <button type="submit" className="search-btn">
                                <Search size={16} />
                                Tìm kiếm
                            </button>
                        </div>
                    </form>

                    <div className="filter-section">
                        <div className="filter-label">
                            <Filter size={16} />
                            Bộ lọc:
                        </div>
                        <div className="filter-group">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="filter-select"
                            >
                                <option value="all">Tất cả trạng thái</option>
                                <option value={ORDER_STATUS.PENDING}>Chờ xử lý</option>
                                <option value={ORDER_STATUS.CONFIRMED}>Đã xác nhận</option>
                                <option value={ORDER_STATUS.PROCESSING}>Đang xử lý</option>
                                <option value={ORDER_STATUS.SHIPPED}>Đã gửi</option>
                                <option value={ORDER_STATUS.DELIVERED}>Đã giao</option>
                                <option value={ORDER_STATUS.CANCELLED}>Đã hủy</option>
                            </select>

                            <select
                                value={paymentFilter}
                                onChange={(e) => setPaymentFilter(e.target.value)}
                                className="filter-select"
                            >
                                <option value="all">Tất cả thanh toán</option>
                                <option value={PAYMENT_STATUS.UNPAID}>Chưa thanh toán</option>
                                <option value={PAYMENT_STATUS.PARTIALLY_PAID}>Thanh toán một phần</option>
                                <option value={PAYMENT_STATUS.PAID}>Đã thanh toán</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Orders Table */}
            <div className="table-container">
                <table className="orders-table">
                    <thead>
                        <tr>
                            <th>Mã đơn hàng</th>
                            <th>Khách hàng</th>
                            <th>Số lượng SP</th>
                            <th>Tổng tiền</th>
                            <th>Trạng thái</th>
                            <th>Thanh toán</th>
                            <th>Ngày tạo</th>
                            <th>Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading && (
                            <tr>
                                <td colSpan="8" className="loading-cell">
                                    Đang tải...
                                </td>
                            </tr>
                        )}

                        {!loading && orders.length === 0 && (
                            <tr>
                                <td colSpan="8" className="empty-cell">
                                    Không có đơn hàng nào
                                </td>
                            </tr>
                        )}

                        {!loading && orders.map((order) => (
                            <tr key={order.id}>
                                <td className="order-code">{order.orderCode}</td>
                                <td>
                                    <div className="customer-info">
                                        <div className="customer-name">{order.customerName}</div>
                                        <div className="customer-phone">{order.customerPhone}</div>
                                    </div>
                                </td>
                                <td>{order.items?.length || 0} sản phẩm</td>
                                <td className="amount">{formatCurrency(order.totalAmount)}</td>
                                <td>{getStatusBadge(order.status)}</td>
                                <td>{getPaymentStatusBadge(order.paymentStatus)}</td>
                                <td>{formatDate(order.createdAt)}</td>
                                <td>
                                    <div className="action-buttons">
                                        <button
                                            onClick={() => handleViewOrder(order)}
                                            className="action-btn view"
                                            title="Xem chi tiết"
                                        >
                                            <Eye size={16} />
                                        </button>

                                        {/* permissions.canEditOrder && */ order.status === ORDER_STATUS.PENDING && (
                                            <button
                                                onClick={() => handleEditOrder(order)}
                                                className="action-btn edit"
                                                title="Chỉnh sửa"
                                            >
                                                <Edit size={16} />
                                            </button>
                                        )}

                                        {/* permissions.canConfirmOrder && */ order.status === ORDER_STATUS.PENDING && (
                                            <button
                                                onClick={() => handleConfirmOrder(order.id)}
                                                className="action-btn confirm"
                                                title="Xác nhận đơn hàng"
                                            >
                                                <Check size={16} />
                                            </button>
                                        )}

                                        {/* permissions.canDeleteOrder && */ (
                                            <button
                                                onClick={() => handleCancelOrder(order.id)}
                                                className="action-btn cancel"
                                                title="Hủy đơn hàng"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="pagination">
                    <div className="pagination-info">
                        Hiển thị {((currentPage - 1) * itemsPerPage) + 1}-{Math.min(currentPage * itemsPerPage, totalItems)} / {totalItems} đơn hàng
                    </div>

                    <div className="pagination-controls">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage <= 1}
                            className="pagination-btn"
                        >
                            Trước
                        </button>

                        <span className="pagination-current">
                            {currentPage} / {totalPages}
                        </span>

                        <button
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage >= totalPages}
                            className="pagination-btn"
                        >
                            Sau
                        </button>
                    </div>
                </div>
            )}

            {/* Order Details Modal */}
            {showOrderDetailsModal && selectedOrderDetails && (
                <div
                    className="modal-overlay"
                    onClick={handleCloseOrderDetails}
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 9999
                    }}
                >
                    <div className="order-details-modal" onClick={(e) => e.stopPropagation()}
                        style={{
                            background: 'white',
                            borderRadius: '16px',
                            width: '90%',
                            maxWidth: '800px',
                            maxHeight: '90vh',
                            overflow: 'hidden',
                            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
                            display: 'flex',
                            flexDirection: 'column'
                        }}>
                        <div className="modal-header" style={{
                            padding: '24px',
                            borderBottom: '1px solid #e5e7eb',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <Package size={24} color="#2563eb" />
                                <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '600' }}>Chi tiết đơn hàng</h2>
                            </div>
                            <button
                                onClick={handleCloseOrderDetails}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    padding: '8px',
                                    borderRadius: '6px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="modal-body" style={{
                            padding: '24px',
                            overflowY: 'auto',
                            flex: 1
                        }}>
                            {/* Order Info */}
                            <div style={{ marginBottom: '24px' }}>
                                <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>Thông tin đơn hàng</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                                    <div>
                                        <strong>Mã đơn hàng:</strong> {selectedOrderDetails.orderCode || selectedOrderDetails.id}
                                    </div>
                                    <div>
                                        <strong>Ngày tạo:</strong> {formatDate(selectedOrderDetails.createdAt)}
                                    </div>
                                    <div>
                                        <strong>Trạng thái:</strong> {getStatusBadge(selectedOrderDetails.status)}
                                    </div>
                                    <div>
                                        <strong>Thanh toán:</strong> {selectedOrderDetails.paymentMethod || 'CASH'}
                                    </div>
                                </div>
                            </div>

                            {/* Customer Info */}
                            {selectedOrderDetails.customer && (
                                <div style={{ marginBottom: '24px' }}>
                                    <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>Thông tin khách hàng</h3>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <User size={16} />
                                            <span>{selectedOrderDetails.customer.fullName || selectedOrderDetails.customer.name || 'Chưa có tên'}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Phone size={16} />
                                            <span>{selectedOrderDetails.customer.phone || 'Chưa có SĐT'}</span>
                                        </div>
                                        {selectedOrderDetails.customer.email && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <Mail size={16} />
                                                <span>{selectedOrderDetails.customer.email}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Order Items */}
                            {selectedOrderDetails.items && selectedOrderDetails.items.length > 0 && (
                                <div style={{ marginBottom: '24px' }}>
                                    <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>Sản phẩm</h3>
                                    <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden' }}>
                                        {selectedOrderDetails.items.map((item, index) => (
                                            <div key={index} style={{
                                                padding: '16px',
                                                borderBottom: index < selectedOrderDetails.items.length - 1 ? '1px solid #e5e7eb' : 'none',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center'
                                            }}>
                                                <div>
                                                    <div style={{ fontWeight: '500' }}>{item.productName || item.name}</div>
                                                    <div style={{ fontSize: '14px', color: '#6b7280' }}>
                                                        Số lượng: {item.quantity} × {formatCurrency(item.price || item.unitPrice)}
                                                    </div>
                                                </div>
                                                <div style={{ fontWeight: '600' }}>
                                                    {formatCurrency(item.totalPrice || (item.quantity * (item.price || item.unitPrice)))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Order Summary */}
                            <div>
                                <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>Tổng kết</h3>
                                <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '16px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span>Tạm tính:</span>
                                        <span>{formatCurrency(selectedOrderDetails.subtotal || selectedOrderDetails.totalAmount)}</span>
                                    </div>
                                    {selectedOrderDetails.discount > 0 && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#dc2626' }}>
                                            <span>Giảm giá ({selectedOrderDetails.discount}%):</span>
                                            <span>-{formatCurrency(selectedOrderDetails.discountAmount || 0)}</span>
                                        </div>
                                    )}
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        borderTop: '1px solid #e5e7eb',
                                        paddingTop: '8px',
                                        fontSize: '18px',
                                        fontWeight: '600'
                                    }}>
                                        <span>Tổng cộng:</span>
                                        <span>{formatCurrency(selectedOrderDetails.totalAmount)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

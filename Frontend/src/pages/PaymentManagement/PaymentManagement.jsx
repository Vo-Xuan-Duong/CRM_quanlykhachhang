import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom"; // Import useLocation
import "../../components/common/CommonStyles.css";
import PaymentAPI from "../../api/PaymentService.js";
import "./PaymentManagement.css";


const VND = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" });
const formatVND = (n) => (typeof n === "number" ? VND.format(n) : "-");

const STATUS_OPTIONS = [
  { value: "", label: "Tất cả" },
  { value: "COMPLETED", label: "Hoàn thành" },
  { value: "PENDING", label: "Đang xử lý" },
  { value: "FAILED", label: "Thất bại" },
  { value: "REVIEW", label: "Chờ xác nhận" },
  { value: "CANCELED", label: "Đã hủy" },
];

const METHOD_OPTIONS = [
  { value: "", label: "Tất cả" },
  { value: "CASH", label: "Tiền mặt" },
  { value: "BANK_TRANSFER", label: "Chuyển khoản" },
  { value: "MOMO", label: "MoMo" },
  { value: "CARD", label: "Thẻ" },
];

const TYPE_OPTIONS = [
  { value: "", label: "Tất cả" },
  { value: "ORDER", label: "Thanh toán đơn hàng" },
  { value: "REFUND", label: "Hoàn tiền" },
  { value: "OTHER", label: "Khác" },
];
const statusClass = (s) =>
({
  COMPLETED: "badge badge--success",
  PENDING: "badge badge--warning",
  FAILED: "badge badge--danger",
  REVIEW: "badge badge--secondary",
  CANCELED: "badge badge--neutral",
}[s] || "badge");

const methodClass = (m) =>
({
  CASH: "chip",
  CARD: "chip chip--blue",
  MOMO: "chip chip--purple",
  BANK_TRANSFER: "chip chip--teal",
}[m] || "chip");

/** ======================
 *  Main Page Component
 *  ====================== */
export default function PaymentManagement() {
  const location = useLocation(); // Add location hook

  // -------- Query/Filters/Sort/Paging states --------
  const [query, setQuery] = useState({
    sortBy: "paidAt",
    sortDir: "desc", // 'asc' | 'desc'
    page: 0,
    size: 10,
  });

  // -------- Data & UI states (no fake data) --------
  const [rows, setRows] = useState([]); // <-- bạn gắn API trả về dữ liệu mảng ở đây
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState("");

  // Check for filter parameter
  const isMyPayments = useMemo(() => {
    const searchParams = new URLSearchParams(location.search);
    return searchParams.get('filter') === 'my';
  }, [location.search]);

  // selections
  const [selectedIds, setSelectedIds] = useState([]);
  const allChecked = rows.length > 0 && selectedIds.length === rows.length;
  const indeterminate = selectedIds.length > 0 && selectedIds.length < rows.length;

  // modal
  const [detailItem, setDetailItem] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);

  // -------- View Mode State --------
  const [viewMode, setViewMode] = useState("list"); // "list" | "qr"

  // -------- Derived stats (tính từ rows trang hiện tại hoặc bạn có thể lấy từ API) --------
  const stats = useMemo(() => {
    const total = typeof totalItems === "number" ? totalItems : 0;
    const completed = rows.filter((r) => r.status === "COMPLETED").length;
    const pending = rows.filter((r) => r.status === "PENDING").length;
    const totalAmount = rows.reduce((acc, r) => acc + (Number(r.amount || 0) || 0), 0);
    return { total, completed, pending, totalAmount };
  }, [rows, totalItems]);

  // -------- Fetch data using PaymentAPI --------
  useEffect(() => {
    const fetchPayments = async () => {
      setLoading(true);
      setErrorText("");

      try {
        // Build query parameters for API
        const apiParams = {
          page: query.page, // API uses 1-based pagination
          size: query.size
        };

        // If filtering for my payments only
        if (isMyPayments) {
          apiParams.employeeId = "current_user";
        }

        console.log("🔄 [API Request] Fetching payments with params:", apiParams);

        // Call real API
        const response = await PaymentAPI.getAllPayments(apiParams);
        console.log("📡 [API Response] Raw response:", response);

        if (response && response.data) {
          let payments = response.data.data || response.data.content || response.data;

          // If response is paginated
          if (Array.isArray(payments)) {
            // Transform API response to match UI format
            const transformedData = payments.map(payment => {
              console.log("🔄 [Transform] Processing payment:", payment);
              return {
                id: payment.id,
                paymentCode: payment.paymentCode || `PAY${payment.id.toString().padStart(6, '0')}`,
                orderId: payment.orderId,
                invoiceNo: payment.orderId,
                customerName: payment.customer?.fullName || payment.customerName || 'N/A',
                customerEmail: payment.customer?.phone || payment.customerPhone || payment.customerEmail || '',
                amount: payment.amount,
                method: payment.method,
                status: payment.status,
                type: payment.type || "ORDER",
                createdAt: payment.paidAt || payment.createdAt || new Date().toISOString(),
                createdBy: payment.createdBy?.fullName || payment.createdBy || 'System',
                urlQRMomo: payment.urlQRMomo,
                momo: payment.momo
              };
            });

            console.log("✅ [API Success] Transformed data:", transformedData);

            setRows(transformedData);
            setTotalItems(response.data.totalElements || response.data.total || transformedData.length);
          } else {
            console.warn("⚠️ [API Warning] Unexpected response format:", response.data);
            throw new Error("Invalid response format from API");
          }
        } else {
          throw new Error("No data received from API");
        }

      } catch (error) {
        console.error("❌ [API Error] Failed to fetch from API:", error);
        setErrorText(`API Error: ${error.message}`);

        // Fallback to mock data when API fails
        console.log("🔄 [Fallback] Using mock data due to API error");
        const mockData = [
          {
            id: 1,
            paymentCode: "PAY000001",
            orderId: "ORD2024001",
            invoiceNo: "ORD2024001",
            customerName: "Nguyễn Văn A",
            customerEmail: "0123456789",
            amount: 1500000,
            method: "MOMO",
            status: "PENDING",
            type: "ORDER",
            createdAt: "2024-01-15T10:30:00Z",
            createdBy: "Admin User",
            urlQRMomo: "https://example.com/qr-momo"
          },
          {
            id: 2,
            paymentCode: "PAY000002",
            orderId: "ORD2024002",
            invoiceNo: "ORD2024002",
            customerName: "Trần Thị B",
            customerEmail: "0987654321",
            amount: 2500000,
            method: "CASH",
            status: "PENDING",
            type: "ORDER",
            createdAt: "2024-01-15T11:45:00Z",
            createdBy: "Staff User"
          },
          {
            id: 3,
            paymentCode: "PAY000003",
            orderId: "ORD2024003",
            invoiceNo: "ORD2024003",
            customerName: "Lê Văn C",
            customerEmail: "0111222333",
            amount: 800000,
            method: "BANK_TRANSFER",
            status: "COMPLETED",
            type: "ORDER",
            createdAt: "2024-01-15T09:15:00Z",
            createdBy: "Admin User"
          },
          {
            id: 4,
            paymentCode: "PAY000004",
            orderId: "ORD2024004",
            invoiceNo: "ORD2024004",
            customerName: "Phạm Thị D",
            customerEmail: "0444555666",
            amount: 3200000,
            method: "MOMO",
            status: "PENDING",
            type: "ORDER",
            createdAt: "2024-01-15T14:20:00Z",
            createdBy: "Staff User",
            urlQRMomo: "https://example.com/qr-momo-2"
          },
          {
            id: 5,
            paymentCode: "PAY000005",
            orderId: "ORD2024005",
            invoiceNo: "ORD2024005",
            customerName: "Hoàng Văn E",
            customerEmail: "0777888999",
            amount: 1800000,
            method: "CARD",
            status: "COMPLETED",
            type: "ORDER",
            createdAt: "2024-01-15T16:30:00Z",
            createdBy: "Manager User"
          },
          {
            id: 6,
            paymentCode: "PAY000006",
            orderId: "ORD2024006",
            invoiceNo: "ORD2024006",
            customerName: "Đỗ Thị F",
            customerEmail: "0666777888",
            amount: 950000,
            method: "MOMO",
            status: "FAILED",
            type: "ORDER",
            createdAt: "2024-01-15T18:45:00Z",
            createdBy: "Staff User"
          }
        ];

        // Apply filters to mock data
        let filteredData = mockData;

        if (query.search) {
          filteredData = filteredData.filter(item =>
            item.customerName.toLowerCase().includes(query.search.toLowerCase()) ||
            item.orderId.toLowerCase().includes(query.search.toLowerCase()) ||
            item.paymentCode.toLowerCase().includes(query.search.toLowerCase())
          );
        }

        if (query.status) {
          filteredData = filteredData.filter(item => item.status === query.status);
        }

        if (query.method) {
          filteredData = filteredData.filter(item => item.method === query.method);
        }

        if (isMyPayments) {
          filteredData = filteredData.filter(item => item.createdBy === "Staff User");
        }

        setRows(filteredData);
        setTotalItems(filteredData.length);
        console.log("📊 [Fallback] Using filtered mock data:", filteredData);
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, [query, isMyPayments]);

  // -------- Handlers --------
  const toggleSort = (key) => {
    setQuery((q) => {
      if (q.sortBy === key) {
        return { ...q, sortDir: q.sortDir === "asc" ? "desc" : "asc", page: 0 };
      }
      return { ...q, sortBy: key, sortDir: "asc", page: 0 };
    });
  };

  const handlePageSize = (e) => setQuery((q) => ({ ...q, size: Number(e.target.value), page: 0 }));
  const gotoPage = (p) => setQuery((q) => ({ ...q, page: p }));
  const totalPages = Math.max(1, Math.ceil((totalItems || 0) / (query.size || 10)));

  const onToggleAll = (e) => {
    if (e.target.checked) setSelectedIds(rows.map((r) => r.id));
    else setSelectedIds([]);
  };
  const onToggleOne = (id, checked) => {
    setSelectedIds((prev) => (checked ? [...new Set([...prev, id])] : prev.filter((x) => x !== id)));
  };

  const exportCSV = () => {
    // TODO: Có thể build từ rows hiện tại hoặc gọi API export theo filter hiện tại
    const headers = ["paymentCode", "invoiceNo", "customerName", "customerEmail", "amount", "method", "status", "createdAt"];
    const csv = [
      headers.join(","),
      ...rows.map((r) =>
        [
          r.paymentCode ?? "",
          r.invoiceNo ?? "",
          safe(r.customerName),
          safe(r.customerEmail),
          r.amount ?? "",
          r.method ?? "",
          r.status ?? "",
          r.createdAt ?? "",
        ]
          .map(csvCell)
          .join(",")
      ),
    ].join("\n");
    downloadFile(csv, `payments_${Date.now()}.csv`, "text/csv;charset=utf-8;");
  };

  // Create / Update / Delete – using PaymentAPI
  const handleCreate = async (payload) => {
    try {
      // Transform form data to API format
      const apiPayload = {
        orderId: payload.orderId,
        amount: payload.amount,
        method: payload.method,
        customer: {
          fullName: payload.customerName,
          phone: payload.customerPhone
        },
        note: payload.note
      };

      const response = await PaymentAPI.createPayment(apiPayload);
      if (response.success) {
        // Transform response back to UI format
        const newPayment = {
          id: response.data.id,
          paymentCode: `PAY${response.data.id.toString().padStart(6, '0')}`,
          orderId: response.data.orderId,
          invoiceNo: response.data.orderId,
          customerName: response.data.customer?.fullName || payload.customerName,
          customerEmail: response.data.customer?.phone || payload.customerPhone,
          amount: response.data.amount,
          method: response.data.method,
          status: response.data.status,
          type: payload.type,
          createdAt: response.data.paidAt || new Date().toISOString(),
          createdBy: response.data.createdBy?.fullName || 'Current User',
          urlQRMomo: response.data.urlQRMomo
        };

        setRows(prevRows => [newPayment, ...prevRows]);
        setTotalItems(prev => prev + 1);
        setCreateOpen(false);
        alert('Tạo thanh toán thành công!');
      } else {
        throw new Error(response.message || "Không thể tạo thanh toán");
      }
    } catch (error) {
      console.error("Error creating payment:", error);
      alert('Có lỗi xảy ra khi tạo thanh toán!');
    }
  };

  const handleUpdate = async (id, payload) => {
    try {
      const response = await PaymentAPI.updatePayment(id, payload);
      if (response.success) {
        // Update local state
        setRows(prevRows =>
          prevRows.map(row =>
            row.id === id
              ? { ...row, ...payload }
              : row
          )
        );
        setEditItem(null);
        alert('Cập nhật thanh toán thành công!');
      } else {
        throw new Error(response.message || "Không thể cập nhật thanh toán");
      }
    } catch (error) {
      console.error("Error updating payment:", error);
      alert('Có lỗi xảy ra khi cập nhật thanh toán!');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa thanh toán này?")) {
      return;
    }

    try {
      const response = await PaymentAPI.deletePayment(id);
      if (response.success) {
        // Remove from local state
        setRows(prevRows => prevRows.filter(row => row.id !== id));
        setTotalItems(prev => prev - 1);
        alert('Xóa thanh toán thành công!');
      } else {
        throw new Error(response.message || "Không thể xóa thanh toán");
      }
    } catch (error) {
      console.error("Error deleting payment:", error);
      alert('Có lỗi xảy ra khi xóa thanh toán!');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) {
      alert("Vui lòng chọn ít nhất một thanh toán để xóa");
      return;
    }

    if (!window.confirm(`Bạn có chắc chắn muốn xóa ${selectedIds.length} thanh toán đã chọn?`)) {
      return;
    }

    try {
      const response = await PaymentAPI.bulkDeletePayments(selectedIds);
      if (response.success) {
        // Remove from local state
        setRows(prevRows => prevRows.filter(row => !selectedIds.includes(row.id)));
        setTotalItems(prev => prev - selectedIds.length);
        setSelectedIds([]);
        alert('Xóa thanh toán thành công!');
      } else {
        throw new Error(response.message || "Không thể xóa thanh toán");
      }
    } catch (error) {
      console.error("Error bulk deleting payments:", error);
      alert('Có lỗi xảy ra khi xóa thanh toán!');
    }
  };

  const handleMarkAsReceived = async (id) => {
    try {
      const response = await PaymentAPI.completePayment(id);
      if (response.success) {
        // Update local state
        setRows(prevRows =>
          prevRows.map(row =>
            row.id === id
              ? { ...row, status: 'COMPLETED' }
              : row
          )
        );
        alert('Đã xác nhận nhận tiền thành công!');
      } else {
        throw new Error(response.message || "Không thể cập nhật trạng thái thanh toán");
      }
    } catch (error) {
      console.error("Error completing payment:", error);
      alert('Có lỗi xảy ra khi xác nhận nhận tiền!');
    }
  };

  const handleCancelPayment = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn hủy thanh toán này?")) {
      return;
    }

    try {
      const response = await PaymentAPI.cancelPayment(id);
      if (response.success) {
        // Update local state
        setRows(prevRows =>
          prevRows.map(row =>
            row.id === id
              ? { ...row, status: 'CANCELED' }
              : row
          )
        );
        alert('Đã hủy thanh toán thành công!');
      } else {
        throw new Error(response.message || "Không thể hủy thanh toán");
      }
    } catch (error) {
      console.error("Error canceling payment:", error);
      alert('Có lỗi xảy ra khi hủy thanh toán!');
    }
  };

  // -------- Render --------
  return (
    <div className="pay-wrap">
      <div className="pay-header">
        <h1>
          Quản lý thanh toán
          {isMyPayments && <span className="header-badge"> - Của tôi</span>}
        </h1>
        <div className="pay-header__actions">
          {/* View Mode Toggle */}
          <div className="view-mode-toggle">
            <button
              className={`btn btn--sm ${viewMode === "list" ? "btn--primary" : "btn--outline"}`}
              onClick={() => setViewMode("list")}
              title="Xem dạng danh sách"
            >
              📋 Danh sách
            </button>
            <button
              className={`btn btn--sm ${viewMode === "qr" ? "btn--primary" : "btn--outline"}`}
              onClick={() => setViewMode("qr")}
              title="Xem dạng mã QR"
            >
              📱 QR Codes
            </button>
          </div>

          <button className="btn btn--outline" onClick={exportCSV} title="Xuất CSV">
            ⤓ Xuất CSV
          </button>
          <button
            className="btn btn--outline"
            onClick={() => window.location.reload()}
            title="Làm mới dữ liệu"
          >
            🔄 Làm mới
          </button>
          <button className="btn" onClick={() => setCreateOpen(true)}>
            + Thêm thanh toán
          </button>
        </div>
      </div>

      <div className="pay-filters">
        <div className="field">
          <label>Tìm kiếm</label>
          <input
            type="text"
            placeholder="Tên/Email/Mã thanh toán/Số hóa đơn"
            value={query.search}
            onChange={(e) => setQuery((q) => ({ ...q, search: e.target.value, page: 0 }))}
          />
        </div>
        <div className="field">
          <label>Trạng thái</label>
          <select value={query.status} onChange={(e) => setQuery((q) => ({ ...q, status: e.target.value, page: 0 }))}>
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Phương thức</label>
          <select value={query.method} onChange={(e) => setQuery((q) => ({ ...q, method: e.target.value, page: 0 }))}>
            {METHOD_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Loại</label>
          <select value={query.type} onChange={(e) => setQuery((q) => ({ ...q, type: e.target.value, page: 0 }))}>
            {TYPE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Statistics */}
      {/* <div className="pay-stats">
        <div className="stat-card">
          <div className="stat-card__value">{stats.total}</div>
          <div className="stat-card__label">Tổng số</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__value">{stats.completed}</div>
          <div className="stat-card__label">Hoàn thành</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__value">{stats.pending}</div>
          <div className="stat-card__label">Đang chờ</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__value">{formatVND(stats.totalAmount)}</div>
          <div className="stat-card__label">Tổng tiền</div>
        </div>
      </div> */}

      <div className="pay-stats">
        <StatCard title="Tổng số thanh toán" value={stats.total} />
        <StatCard title="Đã hoàn thành" value={stats.completed} tone="success" />
        <StatCard title="Đang xử lý" value={stats.pending} tone="warning" />
        <StatCard title="Tổng giá trị (trang hiện tại)" value={formatVND(stats.totalAmount)} />
      </div>

      {/* Conditional rendering based on view mode */}
      {viewMode === "qr" ? (
        <QRViewSection rows={rows} />
      ) : (
        <div className="pay-tablecard">
          <div className="pay-tablecard__head">
            <div className="left">
              {selectedIds.length > 0 ? (
                <>
                  <span>Đã chọn {selectedIds.length}</span>
                  <button className="btn btn--danger btn--sm" onClick={handleBulkDelete}>
                    Xóa đã chọn
                  </button>
                </>
              ) : (
                <span>Danh sách thanh toán</span>
              )}
            </div>
            <div className="right">
              <label className="inline">
                Hiển thị
                <select value={query.size} onChange={handlePageSize}>
                  {[5, 10, 20, 50].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
                / trang
              </label>
            </div>
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th className="cell--check">
                    <IndeterminateCheckbox checked={allChecked} indeterminate={indeterminate} onChange={onToggleAll} />
                  </th>
                  <Th label="Mã thanh toán" sortKey="paymentCode" query={query} onSort={toggleSort} />
                  <Th label="Mã đơn hàng" sortKey="orderId" query={query} onSort={toggleSort} />
                  <Th label="Khách hàng" sortKey="customerName" query={query} onSort={toggleSort} />
                  <Th label="Số tiền" sortKey="amount" query={query} onSort={toggleSort} />
                  <Th label="Phương thức" sortKey="method" query={query} onSort={toggleSort} />
                  <Th label="Trạng thái" sortKey="status" query={query} onSort={toggleSort} />
                  <Th label="Ngày" sortKey="createdAt" query={query} onSort={toggleSort} />
                  <th>Hành động</th>
                </tr>
              </thead>

              <tbody>
                {loading && (
                  <tr>
                    <td colSpan="9" className="cell--center">
                      Đang tải...
                    </td>
                  </tr>
                )}

                {!loading && errorText && (
                  <tr>
                    <td colSpan="9" className="cell--center cell--error">
                      {errorText}
                    </td>
                  </tr>
                )}

                {!loading && !errorText && rows.length === 0 && (
                  <tr>
                    <td colSpan="9" className="cell--center cell--empty">
                      <div className="empty">
                        <div className="empty__icon">🧾</div>
                        <div className="empty__title">No Payments Yet!</div>
                        <div className="empty__hint">Hãy bấm “Thêm thanh toán” để tạo mới, hoặc điều chỉnh bộ lọc.</div>
                      </div>
                    </td>
                  </tr>
                )}

                {!loading &&
                  !errorText &&
                  rows.map((r) => (
                    <tr key={r.id}>
                      <td className="cell--check">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(r.id)}
                          onChange={(e) => onToggleOne(r.id, e.target.checked)}
                        />
                      </td>
                      <td className="mono">{r.paymentCode}</td>
                      <td className="mono">{r.orderId}</td>
                      <td>
                        <div className="stack">
                          <span className="bold">{r.customerName}</span>
                          <span className="muted">{r.customerEmail}</span>
                        </div>
                      </td>
                      <td className="right">{formatVND(Number(r.amount))}</td>
                      <td>
                        <span className={methodClass(r.method)}>{mapMethod(r.method)}</span>
                      </td>
                      <td>
                        <span className={statusClass(r.status)}>{mapStatus(r.status)}</span>
                      </td>
                      <td className="mono">{r.createdAt}</td>
                      <td>
                        <div className="row-actions">
                          <button className="iconbtn" title="Xem" onClick={() => setDetailItem(r)}>
                            👁
                          </button>
                          <button className="iconbtn" title="Sửa" onClick={() => setEditItem(r)}>
                            ✏️
                          </button>
                          <button className="iconbtn" title="Xóa" onClick={() => handleDelete(r.id)}>
                            🗑
                          </button>
                          {/* Hiển thị nút "Đã nhận tiền" cho thanh toán MoMo */}
                          {r.method === 'MOMO' && r.status === 'PENDING' && (
                            <button
                              className="btn btn--sm btn--success"
                              title="Xác nhận đã nhận tiền"
                              onClick={() => handleMarkAsReceived(r.id)}
                            >
                              💰 Đã nhận tiền
                            </button>
                          )}
                          {/* Hiển thị nút "Hủy thanh toán" cho thanh toán đang chờ */}
                          {r.status === 'PENDING' && (
                            <button
                              className="btn btn--sm btn--danger"
                              title="Hủy thanh toán"
                              onClick={() => handleCancelPayment(r.id)}
                            >
                              ❌ Hủy
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="pay-pagination">
            <button className="btn btn--ghost" disabled={query.page === 0} onClick={() => gotoPage(0)}>
              « Đầu
            </button>
            <button className="btn btn--ghost" disabled={query.page === 0} onClick={() => gotoPage(query.page - 1)}>
              ‹ Trước
            </button>
            <span className="page-info">
              Trang <strong>{(query.page || 0) + 1}</strong> / <strong>{totalPages}</strong>
            </span>
            <button
              className="btn btn--ghost"
              disabled={query.page >= totalPages - 1}
              onClick={() => gotoPage(query.page + 1)}
            >
              Sau ›
            </button>
            <button
              className="btn btn--ghost"
              disabled={query.page >= totalPages - 1}
              onClick={() => gotoPage(totalPages - 1)}
            >
              Cuối »
            </button>
          </div>
        </div>
      )}

      {/* ===== Modals ===== */}
      {detailItem && (
        <Modal title="Chi tiết thanh toán" onClose={() => setDetailItem(null)}>
          <DetailView item={detailItem} />
          <div className="modal__footer">
            <button className="btn" onClick={() => setDetailItem(null)}>
              Đóng
            </button>
          </div>
        </Modal>
      )}

      {editItem && (
        <EditModal
          item={editItem}
          onClose={() => setEditItem(null)}
          onSave={(payload) => handleUpdate(editItem.id, payload)}
        />
      )}

      {createOpen && <CreateModal onClose={() => setCreateOpen(false)} onSave={handleCreate} />}
    </div>
  );
}

/** ======================
 *  Sub Components
 *  ====================== */
function StatCard({ title, value, tone }) {
  return (
    <div className={`stat ${tone ? `stat--${tone}` : ""}`}>
      <div className="stat__title">{title}</div>
      <div className="stat__value">{value}</div>
    </div>
  );
}

function Th({ label, sortKey, query, onSort }) {
  const active = query.sortBy === sortKey;
  const dir = active ? query.sortDir : null;
  return (
    <th className={active ? "th--active" : ""} onClick={() => onSort(sortKey)}>
      <span className="th__label">{label}</span>
      <span className={`th__sort ${dir || ""}`}>{active ? (dir === "asc" ? "▲" : "▼") : "↕"}</span>
    </th>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <>
      <div className="backdrop" onClick={onClose} />
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal__header">
          <h3>{title}</h3>
          <button className="iconbtn" onClick={onClose} aria-label="Đóng">
            ✖
          </button>
        </div>
        <div className="modal__body">{children}</div>
      </div>
    </>
  );
}

function DetailView({ item }) {
  const [qrCode, setQrCode] = useState(null);

  // Generate QR code if payment method is MOMO and has QR URL
  useEffect(() => {
    if (item.method === 'MOMO' && (item.urlQRMomo || item.status === 'PENDING')) {
      const generateQR = async () => {
        // Use MoMo QR URL if available, otherwise generate payment info QR
        const qrData = item.urlQRMomo || {
          paymentCode: item.paymentCode,
          orderId: item.orderId,
          amount: item.amount,
          customerName: item.customerName,
          method: item.method,
          timestamp: new Date().toISOString()
        };

        try {
          const qrString = await QRCode.toDataURL(
            typeof qrData === 'string' ? qrData : JSON.stringify(qrData),
            {
              width: 200,
              margin: 2,
              color: {
                dark: '#000000',
                light: '#FFFFFF'
              }
            }
          );
          setQrCode(qrString);
        } catch (error) {
          console.error('Failed to generate QR code:', error);
        }
      };

      generateQR();
    } else {
      setQrCode(null);
    }
  }, [item]);

  return (
    <div className="detail">
      <div className="detail__grid">
        <Field label="Mã thanh toán" value={item.paymentCode} mono />
        <Field label="Mã đơn hàng" value={item.orderId} mono />
        <Field label="Khách hàng" value={item.customerName} />
        <Field label="Số điện thoại" value={item.customerEmail} />
        <Field label="Số tiền" value={formatVND(Number(item.amount))} />
        <Field label="Phương thức" value={mapMethod(item.method)} />
        <Field label="Trạng thái" value={mapStatus(item.status)} />
        <Field label="Ngày tạo" value={item.createdAt} mono />
        <Field label="Người tạo" value={item.createdBy || "-"} />
        <Field label="Ghi chú" value={item.note || "-"} wide />
        {item.urlQRMomo && (
          <Field label="MoMo QR URL" value={item.urlQRMomo} wide />
        )}
      </div>

      {/* Show QR Code if method is MOMO and has QR data */}
      {qrCode && (
        <div className="detail__qr">
          <h4 className="mt">Mã QR thanh toán MoMo</h4>
          <div className="qr-container">
            <img src={qrCode} alt="MoMo QR Code" className="qr-image-detail" />
            <p className="qr-hint">Quét mã QR để thanh toán qua MoMo</p>
          </div>
        </div>
      )}

      {Array.isArray(item.attachments) && item.attachments.length > 0 && (
        <>
          <h4 className="mt">Tệp đính kèm</h4>
          <ul className="attach">
            {item.attachments.map((a) => (
              <li key={a.id}>
                <a href={a.url} target="_blank" rel="noreferrer">
                  {a.name}
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function EditModal({ item, onClose, onSave }) {
  const [form, setForm] = useState({
    amount: item.amount ?? 0,
    method: item.method ?? "",
    status: item.status ?? "",
    note: item.note ?? "",
  });
  return (
    <Modal title={`Chỉnh sửa: ${item.paymentCode || ""}`} onClose={onClose}>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          onSave(form);
        }}
      >
        <div className="form__row">
          <div className="field">
            <label>Số tiền</label>
            <input
              type="number"
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: Number(e.target.value) }))}
              min="0"
              step="1000"
            />
          </div>
          <div className="field">
            <label>Phương thức</label>
            <select value={form.method} onChange={(e) => setForm((f) => ({ ...f, method: e.target.value }))}>
              {METHOD_OPTIONS.filter((x) => x.value !== "").map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Trạng thái</label>
            <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
              {STATUS_OPTIONS.filter((x) => x.value !== "").map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="field">
          <label>Ghi chú</label>
          <textarea rows="3" value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} />
        </div>
        <div className="modal__footer">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" className="btn">
            Lưu thay đổi
          </button>
        </div>
      </form>
    </Modal>
  );
}

function CreateModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    orderId: "",
    customerName: "",
    customerPhone: "",
    amount: 0,
    method: "CASH",
    status: "PENDING",
    type: "ORDER",
    note: "",
  });
  return (
    <Modal title="Thêm thanh toán" onClose={onClose}>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          onSave(form);
        }}
      >
        <div className="form__row">
          <div className="field">
            <label>Mã đơn hàng</label>
            <input
              value={form.orderId}
              onChange={(e) => setForm((f) => ({ ...f, orderId: e.target.value }))}
              placeholder="VD: ORD2024001"
            />
          </div>
          <div className="field">
            <label>Số tiền</label>
            <input
              type="number"
              min="0"
              step="1000"
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: Number(e.target.value) }))}
            />
          </div>
        </div>

        <div className="form__row">
          <div className="field">
            <label>Tên khách hàng</label>
            <input value={form.customerName} onChange={(e) => setForm((f) => ({ ...f, customerName: e.target.value }))} />
          </div>
          <div className="field">
            <label>Số điện thoại</label>
            <input
              value={form.customerPhone}
              onChange={(e) => setForm((f) => ({ ...f, customerPhone: e.target.value }))}
              placeholder="VD: 0123456789"
            />
          </div>
        </div>

        <div className="form__row">
          <div className="field">
            <label>Phương thức</label>
            <select value={form.method} onChange={(e) => setForm((f) => ({ ...f, method: e.target.value }))}>
              {METHOD_OPTIONS.filter((x) => x.value !== "").map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Loại</label>
            <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
              {TYPE_OPTIONS.filter((x) => x.value !== "").map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form__row">
          <div className="field">
            <label>Trạng thái</label>
            <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
              {STATUS_OPTIONS.filter((x) => x.value !== "").map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Ghi chú</label>
            <input value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} />
          </div>
        </div>

        <div className="modal__footer">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" className="btn">
            Tạo mới
          </button>
        </div>
      </form>
    </Modal>
  );
}

function Field({ label, value, mono, wide }) {
  return (
    <div className={`fieldview ${wide ? "fieldview--wide" : ""}`}>
      <div className="label">{label}</div>
      <div className={`value ${mono ? "mono" : ""}`}>{value ?? "-"}</div>
    </div>
  );
}

/** ======================
 *  QR Codes Section Component
 *  ====================== */
function QRCodesSection({ rows }) {
  const [showQRSection, setShowQRSection] = useState(true);

  // Lọc ra các payment đang chờ xử lý và có phương thức QR
  const pendingQRPayments = useMemo(() => {
    return rows.filter(payment =>
      payment.status === 'PENDING' && payment.method === 'QR'
    );
  }, [rows]);

  const [selectedQRPayment, setSelectedQRPayment] = useState(null);

  if (pendingQRPayments.length === 0) {
    return null;
  }

  return (
    <div className="qr-section">
      <div className="qr-section__header">
        <div className="qr-section__title">
          <span className="qr-icon">📱</span>
          <span>Mã QR thanh toán đang chờ xử lý ({pendingQRPayments.length})</span>
        </div>
        <button
          className="btn btn--ghost btn--sm"
          onClick={() => setShowQRSection(!showQRSection)}
        >
          {showQRSection ? '▼' : '▶'} {showQRSection ? 'Ẩn' : 'Hiện'}
        </button>
      </div>

      {showQRSection && (
        <div className="qr-section__content">
          <div className="qr-grid">
            {pendingQRPayments.map((payment) => (
              <QRPaymentCard
                key={payment.id}
                payment={payment}
                onSelect={() => setSelectedQRPayment(payment)}
              />
            ))}
          </div>
        </div>
      )}

      {/* QR Detail Modal */}
      {selectedQRPayment && (
        <QRDetailModal
          payment={selectedQRPayment}
          onClose={() => setSelectedQRPayment(null)}
        />
      )}
    </div>
  );
}

/** ======================
 *  QR Payment Card Component
 *  ====================== */
function QRPaymentCard({ payment, onSelect, showAllMethods = false }) {
  const [qrCode, setQrCode] = useState(null);
  const [generating, setGenerating] = useState(false);

  // Generate QR code for payment
  const generateQRCode = async () => {
    setGenerating(true);
    try {
      // Create QR data object
      const qrData = {
        paymentCode: payment.paymentCode,
        amount: payment.amount,
        invoiceNo: payment.invoiceNo,
        customerName: payment.customerName,
        timestamp: new Date().toISOString()
      };

      // Generate QR code using qrcode library
      const qrString = await QRCode.toDataURL(JSON.stringify(qrData), {
        width: 150,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      setQrCode(qrString);
    } catch (error) {
      console.error('Failed to generate QR code:', error);
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    generateQRCode();
  }, [payment]);

  return (
    <div className="qr-card">
      <div className="qr-card__header">
        <div className="qr-card__title">
          <span className="qr-card__code">{payment.paymentCode}</span>
          <span className="qr-card__amount">{formatVND(Number(payment.amount))}</span>
        </div>
        <button className="btn btn--ghost btn--sm" onClick={onSelect}>
          <span>👁</span>
        </button>
      </div>

      <div className="qr-card__qr">
        {payment.method === 'QR' ? (
          // Show QR code for QR payments
          generating ? (
            <div className="qr-placeholder loading">
              <div className="spinner"></div>
              <span>Đang tạo QR...</span>
            </div>
          ) : qrCode ? (
            <img src={qrCode} alt="QR Code" className="qr-image" />
          ) : (
            <div className="qr-placeholder error">
              <span>❌</span>
              <span>Lỗi tạo QR</span>
              <button className="btn btn--sm" onClick={generateQRCode}>
                Thử lại
              </button>
            </div>
          )
        ) : (
          // Show method icon for non-QR payments
          <div className="payment-method-display">
            <div className="method-icon">
              {payment.method === 'CASH' && '💵'}
              {payment.method === 'CARD' && '💳'}
              {payment.method === 'BANK_TRANSFER' && '🏦'}
              {!['CASH', 'CARD', 'BANK_TRANSFER'].includes(payment.method) && '💰'}
            </div>
            <div className="method-name">
              {mapMethod(payment.method)}
            </div>
          </div>
        )}
      </div>

      <div className="qr-card__info">
        <div className="qr-info-row">
          <span className="label">Khách hàng:</span>
          <span className="value">{payment.customerName}</span>
        </div>
        <div className="qr-info-row">
          <span className="label">Hóa đơn:</span>
          <span className="value">{payment.invoiceNo}</span>
        </div>
        <div className="qr-info-row">
          <span className="label">Thời gian:</span>
          <span className="value">{payment.createdAt}</span>
        </div>
      </div>

      <div className="qr-card__actions">
        <button className="btn btn--primary btn--sm" onClick={onSelect}>
          👁 Xem chi tiết
        </button>
      </div>
    </div>
  );
}

/** ======================
 *  QR Detail Modal Component
 *  ====================== */
function QRDetailModal({ payment, onClose }) {
  const [qrCode, setQrCode] = useState(null);

  useEffect(() => {
    // Generate larger QR code for modal
    const generateLargeQR = async () => {
      const qrData = {
        paymentCode: payment.paymentCode,
        amount: payment.amount,
        invoiceNo: payment.invoiceNo,
        customerName: payment.customerName,
        timestamp: new Date().toISOString()
      };

      try {
        // Generate larger QR code for modal display
        const qrString = await QRCode.toDataURL(JSON.stringify(qrData), {
          width: 300,
          margin: 3,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          }
        });
        setQrCode(qrString);
      } catch (error) {
        console.error('Failed to generate large QR code:', error);
      }
    };

    generateLargeQR();
  }, [payment]);

  const copyQRData = () => {
    const qrData = JSON.stringify({
      paymentCode: payment.paymentCode,
      amount: payment.amount,
      invoiceNo: payment.invoiceNo,
      customerName: payment.customerName,
    });

    navigator.clipboard.writeText(qrData).then(() => {
      alert('Đã copy dữ liệu QR!');
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="qr-modal" onClick={(e) => e.stopPropagation()}>
        <div className="qr-modal__header">
          <h3>Chi tiết thanh toán QR</h3>
          <button className="btn btn--ghost" onClick={onClose}>✕</button>
        </div>

        <div className="qr-modal__content">
          <div className="qr-modal__qr">
            {qrCode ? (
              <img src={qrCode} alt="QR Code Large" className="qr-image-large" />
            ) : (
              <div className="qr-placeholder-large">Đang tải QR...</div>
            )}
          </div>

          <div className="qr-modal__info">
            <div className="info-group">
              <label>Mã thanh toán:</label>
              <span className="mono">{payment.paymentCode}</span>
            </div>
            <div className="info-group">
              <label>Số hóa đơn:</label>
              <span className="mono">{payment.invoiceNo}</span>
            </div>
            <div className="info-group">
              <label>Khách hàng:</label>
              <span>{payment.customerName}</span>
            </div>
            <div className="info-group">
              <label>Email:</label>
              <span>{payment.customerEmail}</span>
            </div>
            <div className="info-group">
              <label>Số tiền:</label>
              <span className="amount">{formatVND(Number(payment.amount))}</span>
            </div>
            <div className="info-group">
              <label>Trạng thái:</label>
              <span className={statusClass(payment.status)}>{mapStatus(payment.status)}</span>
            </div>
            <div className="info-group">
              <label>Thời gian tạo:</label>
              <span>{payment.createdAt}</span>
            </div>
          </div>
        </div>

        <div className="qr-modal__actions">
          <button className="btn btn--outline" onClick={copyQRData}>
            📋 Copy dữ liệu
          </button>
          <button className="btn btn--outline">
            🖨️ In QR
          </button>
          <button className="btn btn--primary">
            ✅ Xác nhận thanh toán
          </button>
        </div>
      </div>
    </div>
  );
}

/** ======================
 *  QR View Section Component (Full QR View)
 *  ====================== */
function QRViewSection({ rows }) {
  const [selectedQRPayment, setSelectedQRPayment] = useState(null);

  // Filter payments for QR view - only show PENDING payments
  const pendingPayments = useMemo(() => {
    return rows.filter(payment => payment.status === 'PENDING');
  }, [rows]);

  return (
    <div className="qr-view-section">
      <div className="qr-view-header">
        <h2>Mã QR thanh toán đang xử lý</h2>
      </div>

      {/* Display only pending payments */}
      <div className="qr-status-group">
        <div className="qr-status-header">
          <h3>
            <span className="badge badge--warning">Đang xử lý</span>
            <span className="count">({pendingPayments.length})</span>
          </h3>
        </div>
        <div className="qr-grid">
          {pendingPayments.map((payment) => (
            <QRPaymentCard
              key={payment.id}
              payment={payment}
              onSelect={() => setSelectedQRPayment(payment)}
              showAllMethods={true}
            />
          ))}
        </div>
      </div>

      {pendingPayments.length === 0 && (
        <div className="qr-empty-state">
          <div className="empty">
            <div className="empty__icon">📱</div>
            <div className="empty__title">Không có thanh toán đang xử lý</div>
            <div className="empty__hint">Tất cả thanh toán đã hoàn thành hoặc thay đổi bộ lọc để xem thanh toán khác.</div>
          </div>
        </div>
      )}

      {/* QR Detail Modal */}
      {selectedQRPayment && (
        <QRDetailModal
          payment={selectedQRPayment}
          onClose={() => setSelectedQRPayment(null)}
        />
      )}
    </div>
  );
}

function IndeterminateCheckbox({ indeterminate, checked, onChange }) {
  const ref = React.useRef();
  useEffect(() => {
    if (!ref.current) return;
    ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return <input ref={ref} type="checkbox" checked={checked} onChange={onChange} />;
}

/** ======================
 *  Utils (map, csv, etc.)
 *  ====================== */
function mapStatus(s) {
  return (
    {
      COMPLETED: "Hoàn thành",
      PENDING: "Đang xử lý",
      FAILED: "Thất bại",
      REVIEW: "Chờ xác nhận",
      CANCELED: "Đã hủy",
    }[s] || s || "-"
  );
}

// Helper functions
function mapMethod(m) {
  return (
    {
      CASH: "Tiền mặt",
      CARD: "Thẻ",
      MOMO: "MoMo",
      BANK_TRANSFER: "Chuyển khoản",
    }[m] || m || "-"
  );
}
function safe(v) {
  if (v == null) return "";
  return String(v).replace(/\n|\r/g, " ").trim();
}
function csvCell(s) {
  const str = String(s ?? "");
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}
function downloadFile(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

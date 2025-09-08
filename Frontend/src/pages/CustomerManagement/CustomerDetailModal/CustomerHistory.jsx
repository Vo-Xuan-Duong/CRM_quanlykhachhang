import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { getCustomerHistorySummary } from "../../../api/CustomerHistoryAPI";
import "./CustomerHistory.css";

// Fetch customer purchase history from API
async function getCustomerHistory(customerId) {
  try {
    console.log("🔄 [CustomerHistory] Loading history for customer:", customerId);

    // Sử dụng API thực tế để lấy lịch sử khách hàng
    const response = await getCustomerHistorySummary(customerId);

    if (!response.success) {
      throw new Error("Failed to fetch customer history");
    }

    const historyData = response.data;

    console.log("✅ [CustomerHistory] History data loaded from API:", historyData);
    return historyData;

  } catch (error) {
    console.error("❌ [CustomerHistory] Error loading history:", error);

    // Fallback to mock data only if API fails
    const fallbackData = {
      purchases: [
        {
          id: 1,
          date: "2024-08-01",
          product: "iPhone 15 Pro + Phụ kiện",
          amount: 32000000,
          orderId: "ORD-001",
          status: "completed",
          items: [
            {
              productName: "iPhone 15 Pro 256GB",
              quantity: 1,
              unitPrice: 29000000
            },
            {
              productName: "Ốp lưng iPhone 15 Pro",
              quantity: 2,
              unitPrice: 500000
            },
            {
              productName: "Cường lực iPhone 15 Pro",
              quantity: 1,
              unitPrice: 200000
            }
          ],
          totalItems: 4
        },
        {
          id: 2,
          date: "2024-09-01",
          product: "AirPods Pro",
          amount: 6000000,
          orderId: "ORD-002",
          status: "completed",
          items: [
            {
              productName: "AirPods Pro (2nd generation)",
              quantity: 1,
              unitPrice: 6000000
            }
          ],
          totalItems: 1
        },
        {
          id: 3,
          date: "2024-09-15",
          product: "Bundle Apple Watch + Phụ kiện",
          amount: 12500000,
          orderId: "ORD-003",
          status: "completed",
          items: [
            {
              productName: "Apple Watch Series 9 GPS 45mm",
              quantity: 1,
              unitPrice: 10000000
            },
            {
              productName: "Dây đeo Sport Loop",
              quantity: 2,
              unitPrice: 800000
            },
            {
              productName: "Sạc không dây Apple Watch",
              quantity: 1,
              unitPrice: 900000
            }
          ],
          totalItems: 4
        }
      ],
      repairs: [
        {
          id: 1,
          date: "2024-08-15",
          device: "iPhone 15 Pro",
          issue: "Vỡ màn hình",
          cost: 3500000,
          status: "completed",
          repairId: "REP-001"
        },
      ],
      summary: {
        totalPurchases: 3,
        totalSpent: 50500000,
        totalRepairs: 1,
        totalRepairCost: 3500000
      }
    };

    console.warn("⚠️ [CustomerHistory] Using fallback data due to API error:", fallbackData);
    return fallbackData;
  }
}

export default function CustomerHistory({ customerId }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState({ purchases: [], repairs: [], summary: null });
  const [usingFallback, setUsingFallback] = useState(false);

  const loadHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      setUsingFallback(false);

      const historyData = await getCustomerHistory(customerId);

      setData(historyData || { purchases: [], repairs: [], summary: null });

      // Check if we're using fallback data
      if (historyData && historyData.purchases && historyData.purchases.length === 3 &&
        historyData.purchases[0].orderId === "ORD-001") {
        setUsingFallback(true);
      }
    } catch (err) {
      setError(err.message || "Không thể tải lịch sử khách hàng");
      setUsingFallback(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [customerId]);

  if (loading) {
    return (
      <div className="customer-history-loading">
        <div className="loading-spinner"></div>
        <p>Đang tải lịch sử khách hàng...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="customer-history-error">
        <p>⚠️ {error}</p>
        <button onClick={() => window.location.reload()} className="retry-btn">
          Thử lại
        </button>
      </div>
    );
  }

  const formatVND = (n) =>
    typeof n === "number"
      ? new Intl.NumberFormat("vi-VN", { style: 'currency', currency: 'VND' }).format(n)
      : n;

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  const getStatusDisplay = (status) => {
    const statusMap = {
      'completed': 'Hoàn thành',
      'pending': 'Đang chờ',
      'processing': 'Đang xử lý',
      'shipped': 'Đã gửi',
      'confirmed': 'Đã xác nhận',
      'cancelled': 'Đã hủy',
      'refunded': 'Đã hoàn tiền'
    };
    return statusMap[status] || status || 'Không xác định';
  };

  const getRepairStatusDisplay = (status) => {
    const statusMap = {
      'completed': 'Hoàn thành',
      'pending': 'Đang chờ',
      'in_progress': 'Đang sửa',
      'cancelled': 'Đã hủy',
      'on_hold': 'Tạm dừng',
      'waiting_parts': 'Chờ linh kiện'
    };
    return statusMap[status] || status || 'Không xác định';
  };

  return (
    <div className="customer-history">
      {/* Data Source Banner */}
      <div className="history-header">
        {usingFallback && (
          <div className="data-source-banner fallback">
            ⚠️ Đang sử dụng dữ liệu mẫu do không thể kết nối API
          </div>
        )}

        {!usingFallback && !loading && (
          <div className="data-source-banner api">
            ✅ Dữ liệu được tải từ API thực tế (Customer ID: {customerId})
          </div>
        )}

        <button
          className="refresh-btn"
          onClick={loadHistory}
          disabled={loading}
          title="Tải lại dữ liệu"
        >
          {loading ? '🔄' : '↻'} Làm mới
        </button>

        <button
          className="test-btn"
          onClick={() => {
            // Force set fallback data để test UI
            const testData = {
              purchases: [
                {
                  id: 1,
                  date: "2024-08-01",
                  product: "iPhone 15 Pro + Phụ kiện",
                  amount: 32000000,
                  orderId: "ORD-001",
                  status: "completed",
                  items: [
                    { productName: "iPhone 15 Pro 256GB", quantity: 1, unitPrice: 29000000 },
                    { productName: "Ốp lưng iPhone 15 Pro", quantity: 2, unitPrice: 500000 },
                    { productName: "Cường lực iPhone 15 Pro", quantity: 1, unitPrice: 200000 }
                  ],
                  totalItems: 4
                },
                {
                  id: 2,
                  date: "2024-09-15",
                  product: "Bundle Apple Watch + Phụ kiện",
                  amount: 12500000,
                  orderId: "ORD-003",
                  status: "completed",
                  items: [
                    { productName: "Apple Watch Series 9 GPS 45mm", quantity: 1, unitPrice: 10000000 },
                    { productName: "Dây đeo Sport Loop", quantity: 2, unitPrice: 800000 },
                    { productName: "Sạc không dây Apple Watch", quantity: 1, unitPrice: 900000 }
                  ],
                  totalItems: 4
                }
              ],
              repairs: [],
              summary: { totalPurchases: 2, totalSpent: 44500000, totalRepairs: 0, totalRepairCost: 0 }
            };
            setData(testData);
            setUsingFallback(true);
            console.log("🧪 [TEST] Set test data with multiple products per order");
          }}
          title="Test hiển thị nhiều sản phẩm"
          style={{ marginLeft: '8px' }}
        >
          🧪 Test UI
        </button>
      </div>

      {/* Summary Statistics */}
      {data.summary && (
        <div className="history-summary">
          <h3>Tổng quan</h3>
          <div className="summary-cards">
            <div className="summary-card">
              <div className="summary-label">Tổng đơn hàng</div>
              <div className="summary-value">{data.summary.totalPurchases}</div>
            </div>
            <div className="summary-card">
              <div className="summary-label">Tổng chi tiêu</div>
              <div className="summary-value">{formatVND(data.summary.totalSpent)}</div>
            </div>
            <div className="summary-card">
              <div className="summary-label">Lần sửa chữa</div>
              <div className="summary-value">{data.summary.totalRepairs}</div>
            </div>
            <div className="summary-card">
              <div className="summary-label">Chi phí sửa chữa</div>
              <div className="summary-value">{formatVND(data.summary.totalRepairCost)}</div>
            </div>
          </div>
        </div>
      )}

      {/* Purchase History */}
      <div className="history-section">
        <h3>Lịch sử mua hàng</h3>
        {data.purchases?.length ? (
          <div className="table-container">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Ngày</th>
                  <th>Sản phẩm</th>
                  <th>Số lượng</th>
                  <th>Số tiền</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {data.purchases.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <span className="order-id">{p.orderId}</span>
                    </td>
                    <td>{formatDate(p.date)}</td>
                    <td>
                      <div className="product-info">
                        {p.items && p.items.length > 0 ? (
                          <div className="product-list">
                            {p.items.map((item, index) => (
                              <div key={index} className="product-item">
                                <span className="product-name">{item.productName || item.name}</span>
                                {item.quantity > 1 && (
                                  <span className="quantity"> x{item.quantity}</span>
                                )}
                                {item.unitPrice && (
                                  <span className="unit-price"> - {formatVND(item.unitPrice)}</span>
                                )}
                              </div>
                            ))}
                            {p.items.length > 1 && (
                              <div className="total-items">
                                Tổng {p.items.length} loại sản phẩm
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="single-product">
                            <span className="product-name">{p.product || 'Sản phẩm không xác định'}</span>
                            {p.totalItems && p.totalItems > 1 && (
                              <span className="item-count">({p.totalItems} sản phẩm)</span>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      {p.items ? p.items.reduce((sum, item) => sum + (item.quantity || 0), 0) : 1}
                    </td>
                    <td className="amount">{formatVND(p.amount)}</td>
                    <td>
                      <span className={`status-badge ${p.status}`}>
                        {getStatusDisplay(p.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <p>Chưa có giao dịch mua hàng.</p>
          </div>
        )}
      </div>

      {/* Repair History */}
      <div className="history-section">
        <h3>Lịch sử sửa chữa</h3>
        {data.repairs?.length ? (
          <div className="table-container">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Mã sửa chữa</th>
                  <th>Ngày</th>
                  <th>Thiết bị</th>
                  <th>Vấn đề</th>
                  <th>Chi phí</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {data.repairs.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <span className="repair-id">{r.repairId}</span>
                    </td>
                    <td>{formatDate(r.date)}</td>
                    <td>{r.device}</td>
                    <td>{r.issue}</td>
                    <td className="amount">{formatVND(r.cost)}</td>
                    <td>
                      <span className={`status-badge ${r.status}`}>
                        {getRepairStatusDisplay(r.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <p>Chưa có lịch sử sửa chữa.</p>
          </div>
        )}
      </div>
    </div>
  );
}

CustomerHistory.propTypes = {
  customerId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
};

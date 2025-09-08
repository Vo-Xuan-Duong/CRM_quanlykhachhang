import React, { useMemo, useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Plus, X, Search } from "lucide-react";
import "./WarrantyLookup.css";
import "./WarrantyModal.css";
import { lookupWarranty, getWarranties } from "../../api/warranties";
import WarrantyCreate from "./WarrantyCreate";

const formatVND = (n) =>
  Number(n || 0).toLocaleString("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 });

const WarrantyLookup = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [imei, setImei] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // {ok, data|error}
  const [touched, setTouched] = useState(false);

  // ======== NEW: state quản lý list warranties ========
  const [warranties, setWarranties] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [sort, setSort] = useState("createdAt,desc");
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState(""); // "", ACTIVE, EXPIRED, PROCESSING ...

  const [showCreateForm, setShowCreateForm] = useState(false);

  // Handle data from QR scan navigation
  useEffect(() => {
    if (location.state?.foundWarranty) {
      const warranty = location.state.foundWarranty;
      const searchTerm = location.state.searchTerm || '';

      // Set search fields
      if (searchTerm) {
        if (searchTerm.includes('WR') || searchTerm.includes('WRT')) {
          // It's a warranty code, search in general search
          setQ(searchTerm);
        } else if (searchTerm.length >= 10) {
          // Looks like IMEI
          setImei(searchTerm);
        } else {
          // Might be phone number
          setPhone(searchTerm);
        }
      }

      // Set result with found warranty
      setResult({
        ok: true,
        data: [warranty] // Wrap in array to match API response format
      });
      setTouched(true);

      // Clear location state
      window.history.replaceState({}, document.title);
    } else if (location.state?.searchError) {
      // Handle error from QR scan
      const searchTerm = location.state.searchTerm || '';
      const errorMessage = location.state.searchError || '';

      // Set search field with scanned term
      if (searchTerm) {
        if (searchTerm.includes('WR') || searchTerm.includes('WRT')) {
          setQ(searchTerm);
        } else if (searchTerm.length >= 10) {
          setImei(searchTerm);
        } else {
          setPhone(searchTerm);
        }
      }

      // Set error result
      setResult({
        ok: false,
        error: errorMessage
      });
      setTouched(true);

      // Clear location state
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);  // Function để load warranties với pagination + filter
  const loadWarranties = async (params = {}) => {
    try {
      const merged = {
        page,
        size,
        sort,
        q,
        status: statusFilter || undefined,
        ...params,
      };
      const data = await getWarranties(merged);
      console.log("Request: GET /api/v1/warranties", merged);
      setWarranties(data.content || []);
      setTotalElements(Number(data.totalElements || 0));
      return data;
    } catch (err) {
      console.error("Error loading warranties:", err);
      throw err;
    }
  };

  // Lần đầu vào trang: load danh sách
  useEffect(() => {
    loadWarranties();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Khi đổi page/size/sort/statusFilter → load lại
  useEffect(() => {
    loadWarranties();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, size, sort, statusFilter]);

  // Khi nhấn Enter ở ô tìm kiếm danh sách
  const onSearchEnter = (e) => {
    if (e.key === "Enter") {
      setPage(0);
      loadWarranties({ page: 0, q });
    }
  };

  // Đổi status filter
  const onChangeStatus = (val) => {
    setStatusFilter(val);
    setPage(0);
  };

  // Đổi page size
  const onChangeSize = (val) => {
    setSize(val);
    setPage(0);
  };

  // ======= ESC để đóng modal tạo bảo hành =======
  useEffect(() => {
    const handleEscKey = (event) => {
      if (event.key === "Escape" && showCreateForm) {
        setShowCreateForm(false);
      }
    };
    if (showCreateForm) {
      document.addEventListener("keydown", handleEscKey);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEscKey);
      document.body.style.overflow = "unset";
    };
  }, [showCreateForm]);

  // Tra cứu nhanh warranties (nếu muốn dùng riêng)
  const searchWarranties = async (searchTerm, filters = {}) => {
    const params = {
      q: searchTerm,
      ...filters,
      page: 0,
    };
    setQ(searchTerm || "");
    setPage(0);
    return await loadWarranties(params);
  };

  // Lọc theo status (nếu muốn dùng riêng)
  const filterWarrantiesByStatus = async (status) => {
    setPage(0);
    setStatusFilter(status || "");
    return await loadWarranties({ status, page: 0 });
  };

  // Tiếp nhận bảo hành
  const handleCreateWarrantyTicket = async (warrantyData) => {
    try {
      alert(`Tạo phiếu tiếp nhận cho IMEI: ${warrantyData?.device?.imei || warrantyData?.imei || "N/A"}`);
      // const ticket = await createWarrantyTicket(warrantyData);
      // navigate(`/warranty/ticket/${ticket.id}`);
    } catch (err) {
      alert("Lỗi khi tạo phiếu tiếp nhận: " + (err.message || "Unknown error"));
    }
  };

  // Hoàn tất bảo hành
  const handleCompleteWarranty = async (warrantyData) => {
    try {
      const confirmed = window.confirm("Xác nhận hoàn tất bảo hành và trả máy cho khách hàng?");
      if (confirmed) {
        alert(`Hoàn tất bảo hành cho IMEI: ${warrantyData?.device?.imei || warrantyData?.imei || "N/A"}`);
        // await completeWarranty(warrantyData.warranty.id);
        // loadWarranties();
      }
    } catch (err) {
      alert("Lỗi khi hoàn tất bảo hành: " + (err.message || "Unknown error"));
    }
  };

  // Khi tạo bảo hành mới xong
  const handleWarrantyCreated = (newWarranty) => {
    setShowCreateForm(false);
    // reload list:
    loadWarranties({ page: 0 });
    alert("Tạo bảo hành mới thành công!");
  };

  const toggleCreateForm = () => setShowCreateForm((s) => !s);

  const imeiHint = useMemo(() => {
    if (!touched) return "";
    if (!imei) return "";
    if (imei.length < 14) return "IMEI thường 14–16 ký tự.";
    return "";
  }, [imei, touched]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setTouched(true);
    setLoading(true);
    setResult(null);

    try {
      const params = {
        imei: imei.trim(),
      };
      if (phone.trim()) params.phone = phone.trim();

      const data = await lookupWarranty(params);
      setResult({ ok: true, data });
    } catch (err) {
      let msg = "Không tìm thấy thông tin bảo hành";
      if (err?.response?.data?.message) msg = err.response.data.message;
      else if (err?.message) msg = err.message;
      setResult({ ok: false, error: msg });
    }
    setLoading(false);
  };

  const onClear = () => {
    setImei("");
    setPhone("");
    setResult(null);
    setTouched(false);
  };

  // Function test hiển thị kết quả mẫu
  const testDisplayResult = () => {
    console.log("🎭 [TEST] Testing display with mock result...");
    const mockResult = {
      ok: true,
      data: {
        customer: {
          name: "Nguyễn Văn A",
          phone: "0912345678",
          email: "test@example.com"
        },
        device: {
          imei: "123456789012345",
          model: "iPhone 15 Pro",
          color: "Deep Purple",
          storage: "256GB"
        },
        order: {
          id: "ORD001",
          createdAt: "2024-01-15",
          totalAmount: 25000000,
          status: "COMPLETED"
        },
        warranty: {
          id: "WTY001",
          startDate: "2024-01-15",
          endDate: "2025-01-15",
          months: 12,
          status: "ACTIVE",
          notes: "Bảo hành chính hãng",
          history: [
            {
              at: "2024-01-15 10:30",
              title: "Tạo bảo hành",
              note: "Bảo hành được tạo khi mua hàng"
            },
            {
              at: "2024-02-20 14:15",
              title: "Kiểm tra định kỳ",
              note: "Khách hàng mang máy kiểm tra"
            }
          ]
        }
      }
    };
    setResult(mockResult);
    console.log("✅ [TEST] Mock result set:", mockResult);
  };

  const handleScanQR = () => navigate("/qr-scan");

  const totalPages = Math.max(1, Math.ceil((totalElements || 0) / Number(size || 10)));

  return (
    <div className="wl">
      <div className="wl__head">
        <h1 className="wl__title">Quản Lý bảo hành</h1>
        <div className="wl__actions">
          <button className="btn btn--primary" onClick={toggleCreateForm}>
            <Plus size={16} />
            {showCreateForm ? "Đóng form" : "Tạo bảo hành mới"}
          </button>
          <button className="btn btn--green" onClick={handleScanQR}>
            Quét QR / Barcode
          </button>
          {/* <button
            className="btn btn--warning"
            onClick={async () => {
              console.log("🧪 [WARRANTY TEST] Testing warranty APIs...");
              try {
                // Test getWarranties API
                const warrantiesData = await getWarranties({
                  page: 0,
                  size: 5,
                  sort: 'createdAt,desc'
                });
                console.log("✅ [TEST] getWarranties result:", warrantiesData);

                // Test lookupWarranty API với IMEI test
                const lookupData = await lookupWarranty({ imei: "123456789012345" });
                console.log("✅ [TEST] lookupWarranty result:", lookupData);

                alert(`✅ API Tests Completed!\nCheck console for details.\n\ngetWarranties: ${warrantiesData.content ? warrantiesData.content.length : 0} items\nlookupWarranty: ${lookupData ? 'Success' : 'No data'}`);

              } catch (error) {
                console.error("❌ [TEST] API Test failed:", error);
                alert(`❌ API Test Failed: ${error.message}\n\nDetails in console.`);
              }
            }}
            style={{ marginLeft: '10px' }}
          >
            🧪 Test API
          </button> */}
        </div>
      </div>

      {/* Modal tạo bảo hành mới */}
      {showCreateForm && (
        <div
          className="warranty-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCreateForm(false);
          }}
        >
          <div className="warranty-modal-container">
            <div className="warranty-modal-header">
              <h2 className="warranty-modal-title">Tạo bảo hành mới</h2>
              <button className="warranty-modal-close" onClick={() => setShowCreateForm(false)} type="button">
                <X size={20} />
              </button>
            </div>
            <div className="warranty-modal-body">
              <WarrantyCreate onCreated={handleWarrantyCreated} />
            </div>
          </div>
        </div>
      )}

      {/* Form tra cứu nhanh theo IMEI/SĐT */}
      <form className="card wl__form" onSubmit={onSubmit}>
        <div className="wl__form-grid">
          <div className="form-group">
            <label>IMEI / Serial</label>
            <input
              value={imei}
              onChange={(e) => setImei(e.target.value)}
              onBlur={() => setTouched(true)}
              placeholder="Nhập IMEI (14–16 ký tự)"
              className={imeiHint ? "is-invalid" : ""}
            />
            {imeiHint && <div className="hint error">{imeiHint}</div>}
          </div>

          <div className="form-group">
            <label>Số điện thoại khách hàng (tuỳ chọn)</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="VD: 0912xxxxxx" />
            <div className="hint">Có thể dùng SĐT để tra nhanh lịch sử thiết bị.</div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn--primary" disabled={loading}>
              {loading ? "Đang tra..." : "Tra cứu"}
            </button>
            <button type="button" className="btn" onClick={onClear} disabled={loading}>
              Làm mới
            </button>
            {/* <button
              type="button"
              className="btn btn--info"
              onClick={() => {
                setImei("123456789012345");
                setPhone("0912345678");
                console.log("🎯 [TEST] Set test data for warranty lookup");
              }}
              disabled={loading}
              style={{ marginLeft: '10px' }}
            >
              📝 Dữ liệu test
            </button>
            <button
              type="button"
              className="btn btn--success"
              onClick={testDisplayResult}
              disabled={loading}
              style={{ marginLeft: '10px' }}
            >
              🎭 Test hiển thị
            </button> */}
          </div>
        </div>
      </form>

      {/* Kết quả tra cứu chi tiết */}
      <div className="wl__result">
        {!result && <EmptyState />}

        {result && !result.ok && (
          <div className="card empty error">
            <div className="empty__icon">⚠️</div>
            <div className="empty__title">{result.error}</div>
            <div className="empty__desc">Kiểm tra lại IMEI/SĐT hoặc thử quét QR/Barcode.</div>
          </div>
        )}

        {result && result.ok && (
          <div className="wl__grid">
            <InfoCard
              data={result.data}
              onCreateTicket={handleCreateWarrantyTicket}
              onComplete={handleCompleteWarranty}
            />
            <Timeline history={result.data?.warranty?.history} />
          </div>
        )}
      </div>

      {/* ========== NEW: Danh sách bảo hành (table + filter + phân trang) ========== */}
      <div className="card wl__list">
        <div className="wl__list-head">
          <h2 className="card__title">Danh sách bảo hành</h2>
          <div className="wl__list-controls">
            <div className="input-with-icon">
              <Search size={16} />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={onSearchEnter}
                placeholder="Tìm theo IMEI / SĐT / tên KH..."
              />
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  setPage(0);
                  loadWarranties({ page: 0, q });
                }}
              >
                Tìm
              </button>
            </div>

            <select value={statusFilter} onChange={(e) => onChangeStatus(e.target.value)}>
              <option value="">Tất cả trạng thái</option>
              <option value="ACTIVE">Còn hạn</option>
              <option value="EXPIRED">Hết hạn</option>
              <option value="PROCESSING">Đang xử lý</option>
            </select>

            <select value={size} onChange={(e) => onChangeSize(Number(e.target.value))}>
              <option value={10}>10 / trang</option>
              <option value={20}>20 / trang</option>
              <option value={50}>50 / trang</option>
            </select>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Khách hàng</th>
                <th>Sản phẩm</th>
                <th>IMEI</th>
                <th>Bắt đầu</th>
                <th>Kết thúc</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {(!warranties || warranties.length === 0) && (
                <tr>
                  <td colSpan={9} style={{ textAlign: "center", padding: 16 }}>
                    Không có dữ liệu.
                  </td>
                </tr>
              )}

              {warranties?.map((it, idx) => {
                const customerName =
                  it?.customer?.fullName || it?.customer?.name || it?.customerName || "-";
                const productName = it?.device?.productName || it?.productName || it?.deviceName || "-";
                const imeiVal = it?.device?.imei || it?.imei || "-";
                const start = it?.warranty?.startDate || it?.startDate || "-";
                const end = it?.warranty?.endDate || it?.endDate || "-";
                const statusText = it?.warranty?.status || it?.status || "-";

                const kind =
                  /expired|hết/i.test(statusText)
                    ? "void"
                    : /process|đang/i.test(statusText)
                      ? "warning"
                      : "success";

                return (
                  <tr key={it.id ?? `${idx}-${imeiVal}`}>
                    <td>{page * size + idx + 1}</td>
                    <td>{customerName}</td>
                    <td>{productName}</td>
                    <td>{imeiVal}</td>
                    <td>{start}</td>
                    <td>{end}</td>
                    <td>
                      <Badge kind={kind}>{statusText}</Badge>
                    </td>
                    <td className="table-actions">
                      {/* Nếu có route chi tiết, mở bằng navigate */}
                      {it.id ? (
                        <button className="link" onClick={() => navigate(`/warranties/${it.id}`)}>
                          Xem
                        </button>
                      ) : null}
                      <button
                        className="link"
                        onClick={() =>
                          handleCreateWarrantyTicket({
                            id: it.id,
                            customer: it.customer,
                            device: it.device ?? { imei: imeiVal },
                            warranty: it.warranty ?? { startDate: start, endDate: end, status: statusText },
                          })
                        }
                      >
                        Tiếp nhận
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <button className="btn" onClick={() => setPage(0)} disabled={page <= 0}>
            « Đầu
          </button>
          <button className="btn" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page <= 0}>
            ‹ Trước
          </button>

          <span className="page-info">
            Trang <b>{page + 1}</b> / {totalPages} • Tổng: <b>{totalElements}</b>
          </span>

          <button
            className="btn"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
          >
            Sau ›
          </button>
          <button
            className="btn"
            onClick={() => setPage(totalPages - 1)}
            disabled={page >= totalPages - 1}
          >
            Cuối »
          </button>
        </div>
      </div>
      {/* ========== END LIST ========== */}
    </div>
  );
};

/** ====== Presentational components ====== */
const Badge = ({ kind = "default", children }) => {
  const cls = `badge ${kind === "success" ? "badge--success" : kind === "danger" ? "badge--danger" : kind === "warning" ? "badge--warning" : ""
    }`;
  return <span className={cls}>{children}</span>;
};

const EmptyState = () => (
  <div className="card empty">
    <div className="empty__icon">🔎</div>
    <div className="empty__title">Nhập IMEI hoặc SĐT để tra bảo hành</div>
    <div className="empty__desc">Hỗ trợ quét QR/Barcode để điền nhanh.</div>
  </div>
);

const Row = ({ label, children }) => (
  <div className="row">
    <div className="row__label">{label}</div>
    <div className="row__value">{children}</div>
  </div>
);

const InfoCard = ({ data, onCreateTicket, onComplete }) => {
  const { customer, device, order, warranty } = data;

  const now = new Date();
  const end = new Date(warranty.endDate);
  const isExpired = end < now;
  const badgeKind = warranty.status === "Đang xử lý" ? "warning" : isExpired ? "danger" : "success";

  return (
    <div className="card">
      <div className="card__head">
        <h3 className="card__title">Thông tin bảo hành</h3>
        <Badge kind={badgeKind}>{isExpired ? "Hết hạn" : warranty.status}</Badge>
      </div>

      <div className="card__section">
        <h4 className="section__title">Khách hàng</h4>
        <Row label="Họ tên">{customer.name}</Row>
        <Row label="SĐT">{customer.phone}</Row>
      </div>

      <div className="card__section">
        <h4 className="section__title">Thiết bị</h4>
        <Row label="Sản phẩm">{device.productName}</Row>
        <Row label="IMEI">{device.imei}</Row>
        <Row label="Màu/Model">
          {device.color} • {device.sku}
        </Row>
      </div>

      <div className="card__section">
        <h4 className="section__title">Đơn hàng</h4>
        <Row label="Mã đơn">{order.code}</Row>
        <Row label="Ngày mua">{order.date}</Row>
        <Row label="Giá trị">{formatVND(order.price)}</Row>
      </div>

      <div className="card__section">
        <h4 className="section__title">Bảo hành</h4>
        <Row label="Bắt đầu">{warranty.startDate}</Row>
        <Row label="Kết thúc">{warranty.endDate}</Row>
        <Row label="Trạng thái">
          <Badge kind={badgeKind}>{isExpired ? "Hết hạn" : warranty.status}</Badge>
        </Row>
      </div>

      <div className="card__footer">
        <button className="btn btn--green" onClick={() => onCreateTicket && onCreateTicket(data)}>
          Tiếp nhận bảo hành
        </button>
        <button className="btn" onClick={() => onComplete && onComplete(data)}>
          Hoàn tất / Trả máy
        </button>
      </div>
    </div>
  );
};

const Timeline = ({ history = [] }) => (
  <div className="card">
    <div className="card__head">
      <h3 className="card__title">Lịch sử xử lý</h3>
    </div>
    <ul className="timeline">
      {history?.length === 0 && <li className="timeline__empty">Chưa có lịch sử bảo hành.</li>}
      {history?.map((h, i) => (
        <li key={i} className="timeline__item">
          <div className="dot" />
          <div className="content">
            <div className="time">{h.at}</div>
            <div className="title">{h.title}</div>
            {h.note && <div className="note">{h.note}</div>}
          </div>
        </li>
      ))}
    </ul>
  </div>
);

export default WarrantyLookup;

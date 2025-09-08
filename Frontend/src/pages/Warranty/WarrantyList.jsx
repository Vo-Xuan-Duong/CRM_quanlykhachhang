import React, { useEffect, useState } from "react";
import { getWarranties } from "../../api/warranties";

export default function WarrantyList() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setLoading(true); setErr("");
    getWarranties({ page, size })
      .then(res => {
        setData(res.content || []);
        setTotal(res.totalElements || 0);
      })
      .catch(e => setErr(e?.message || "Lỗi tải danh sách bảo hành"))
      .finally(() => setLoading(false));
  }, [page, size]);

  return (
    <div style={{ maxWidth: 900, margin: "0 auto" }}>
      <h3>Danh sách bảo hành</h3>
      {err && <div className="alert alert--error">{err}</div>}
      {loading ? <div>Đang tải...</div> : (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Khách hàng</th>
              <th>IMEI/Serial</th>
              <th>Ngày bắt đầu</th>
              <th>Thời hạn (tháng)</th>
              <th>Ghi chú</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 && <tr><td colSpan={6}>Không có dữ liệu</td></tr>}
            {data.map(w => (
              <tr key={w.id}>
                <td>{w.id}</td>
                <td>{w.customerName || w.customerId}</td>
                <td>{w.imei || w.serial || w.serialUnitId}</td>
                <td>{w.startDate}</td>
                <td>{w.months}</td>
                <td>{w.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div style={{ marginTop: 16, display: "flex", gap: 8, alignItems: "center" }}>
        <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}>Trang trước</button>
        <span>Trang {page + 1}</span>
        <button onClick={() => setPage(p => p + 1)} disabled={(page + 1) * size >= total}>Trang sau</button>
        <span style={{ marginLeft: 16 }}>Tổng: {total}</span>
      </div>
    </div>
  );
}

import React, { useMemo } from "react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import "./EcommerceDashboard.css";

/* ================= FAKE DATA ================= */

// Doanh thu theo tuần (week = thứ Hai đầu tuần)
const fakeWeeklyRevenue = [
  { week: "2025-08-04", revenue: 12000000 },
  { week: "2025-08-11", revenue: 17500000 },
  { week: "2025-08-18", revenue: 14200000 },
  { week: "2025-08-25", revenue: 19800000 },
  { week: "2025-09-01", revenue: 21000000 },
];

// Tỷ trọng doanh thu theo thương hiệu (giá trị %)
const fakeBrandShare = [
  { name: "Apple", value: 38 },
  { name: "Samsung", value: 27 },
  { name: "Xiaomi", value: 15 },
  { name: "Oppo", value: 10 },
  { name: "Khác", value: 10 },
];

// Top sản phẩm bán chạy
const fakeTopProducts = [
  { id: 1, name: "iPhone 15 Pro Max", brand: "Apple", qty: 120, revenue: 480000000, avgPrice: 40000000 },
  { id: 2, name: "Samsung S24 Ultra", brand: "Samsung", qty: 95, revenue: 285000000, avgPrice: 30000000 },
  { id: 3, name: "Xiaomi 14", brand: "Xiaomi", qty: 80, revenue: 96000000, avgPrice: 12000000 },
  { id: 4, name: "Oppo Reno10", brand: "Oppo", qty: 60, revenue: 72000000, avgPrice: 12000000 },
  { id: 5, name: "iPhone 14", brand: "Apple", qty: 55, revenue: 99000000, avgPrice: 18000000 },
];

// Top khách hàng chi tiêu nhiều nhất
const fakeTopCustomers = [
  { customerId: 1, customerName: "Nguyen Van A", phone: "0901234567", email: "a@gmail.com", tier: "Vàng", totalOrders: 12, totalSpent: 120000000, averageOrderValue: 10000000, lastOrderDate: "2025-09-01" },
  { customerId: 2, customerName: "Tran Thi B", phone: "0912345678", email: "b@gmail.com", tier: "Bạc", totalOrders: 10, totalSpent: 90000000, averageOrderValue: 9000000, lastOrderDate: "2025-08-28" },
  { customerId: 3, customerName: "Le Van C", phone: "0987654321", email: "c@gmail.com", tier: "Đồng", totalOrders: 8, totalSpent: 60000000, averageOrderValue: 7500000, lastOrderDate: "2025-08-25" },
  { customerId: 4, customerName: "Pham Thi D", phone: "0978123456", email: "d@gmail.com", tier: "Vàng", totalOrders: 7, totalSpent: 70000000, averageOrderValue: 10000000, lastOrderDate: "2025-08-20" },
  { customerId: 5, customerName: "Hoang Van E", phone: "0934567890", email: "e@gmail.com", tier: "Bạc", totalOrders: 6, totalSpent: 50000000, averageOrderValue: 8333333, lastOrderDate: "2025-08-15" },
];

/* ================= HELPERS ================= */

const VND = (n) =>
  Number(n || 0).toLocaleString("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 });

const PieColors = ["#4F46E5", "#22C55E", "#F59E0B", "#EF4444", "#06B6D4", "#8B5CF6"];

/* ================= PAGE ================= */

export default function EcommerceDashboard() {
  // Tính KPI từ fake data
  const kpis = useMemo(() => {
    const totalRevenue = fakeTopProducts.reduce((s, p) => s + (p.revenue || 0), 0);
    const last = fakeWeeklyRevenue[fakeWeeklyRevenue.length - 1]?.revenue || 0;
    const prev = fakeWeeklyRevenue[fakeWeeklyRevenue.length - 2]?.revenue || 0;
    const revenueGrowthRate = prev ? ((last - prev) / prev) * 100 : 0;
    const totalRevenueToday = Math.round(last / 7); // ước lượng trung bình ngày
    // Tháng 09/2025 trong mẫu: tuần 2025-09-01
    const totalRevenueThisMonth = fakeWeeklyRevenue
      .filter(w => w.week.startsWith("2025-09"))
      .reduce((s, w) => s + w.revenue, 0);

    return {
      totalRevenue,
      totalRevenueToday,
      totalRevenueThisMonth,
      revenueGrowthRate,
    };
  }, []);

  return (
    <div className="dashboard">
      <h1 className="page-title">Thống kê </h1>

      <KPISection kpis={kpis} />

      <div className="grid">
        <WeeklyRevenueCard data={fakeWeeklyRevenue} span="2" />
        <BrandSharePieCard data={fakeBrandShare} />
        <TopSellingCard items={fakeTopProducts} />
        <TopCustomersCard items={fakeTopCustomers} span="2" />
        <RecentOrdersCard />
      </div>
    </div>
  );
}

/* ================= WIDGETS ================= */

function KPISection({ kpis }) {
  return (
    <>
      <div className="grid grid--kpi">
        <Card title="Doanh thu tích lũy">
          <div className="kpi">
            <div className="kpi__value">{VND(kpis.totalRevenue)}</div>
            <div className="kpi__sub">Tổng tất cả thời gian</div>
          </div>
        </Card>
        <Card title="Doanh thu hôm nay">
          <div className="kpi">
            <div className="kpi__value">{VND(kpis.totalRevenueToday)}</div>
            <div className="kpi__sub">Ước tính theo TB tuần</div>
          </div>
        </Card>
        <Card title="Doanh thu tháng này">
          <div className="kpi">
            <div className="kpi__value">{VND(kpis.totalRevenueThisMonth)}</div>
            <div className="kpi__sub">Tháng hiện tại</div>
          </div>
        </Card>
        <Card title="Tăng trưởng doanh thu">
          <div className="kpi">
            <div className="kpi__value">{kpis.revenueGrowthRate.toFixed(1)}%</div>
            <div className="kpi__sub">So với tuần trước</div>
          </div>
        </Card>
      </div>
    </>
  );
}

function WeeklyRevenueCard({ data, span }) {
  return (
    <Card title="Doanh thu theo tuần" span={span}>
      <div className="chart">
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="week" />
            <YAxis />
            <Tooltip formatter={(v) => VND(v)} />
            <Legend />
            <Line type="monotone" dataKey="revenue" name="Doanh thu" stroke="#10B981" strokeWidth={2} dot />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

function BrandSharePieCard({ data }) {
  return (
    <Card title="Tỷ trọng doanh thu theo thương hiệu">
      <div className="chart">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" outerRadius={110} label>
              {(data || []).map((_, i) => <Cell key={i} fill={PieColors[i % PieColors.length]} />)}
            </Pie>
            <Tooltip formatter={(v) => [`${v}%`, "Tỷ trọng"]} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

function TopSellingCard({ items }) {
  return (
    <Card title="Top sản phẩm bán chạy">
      <div className="chart">
        <ResponsiveContainer>
          <BarChart data={items} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="qty" name="Số lượng" fill="#6366F1" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="tablewrap" style={{ marginTop: 10 }}>
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Sản phẩm</th>
              <th>Thương hiệu</th>
              <th>SL bán</th>
              <th>Doanh thu</th>
              <th>Giá TB</th>
            </tr>
          </thead>
          <tbody>
            {items?.map((p, i) => (
              <tr key={p.id}>
                <td>{i + 1}</td>
                <td>{p.name}</td>
                <td>{p.brand}</td>
                <td>{p.qty}</td>
                <td>{VND(p.revenue)}</td>
                <td>{VND(p.avgPrice)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function TopCustomersCard({ items, span }) {
  return (
    <Card title="Top khách hàng chi tiêu nhiều nhất" span={span}>
      <div className="tablewrap">
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Tên KH</th>
              <th>Điện thoại</th>
              <th>Email</th>
              <th>Hạng</th>
              <th>Tổng đơn</th>
              <th>Tổng chi tiêu</th>
              <th>Giá trị TB</th>
              <th>Đơn cuối</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr><td colSpan={9} className="muted">Chưa có dữ liệu.</td></tr>
            )}
            {items.map((c, i) => (
              <tr key={c.customerId || i}>
                <td>{i + 1}</td>
                <td>{c.customerName}</td>
                <td>{c.phone}</td>
                <td>{c.email}</td>
                <td>{c.tier}</td>
                <td>{c.totalOrders}</td>
                <td>{VND(c.totalSpent)}</td>
                <td>{VND(c.averageOrderValue)}</td>
                <td>{c.lastOrderDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function RecentOrdersCard() {
  // FAKE DATA
  const orders = [
    { id: 'ORD20250901', customer: 'Nguyen Van A', value: 15000000, status: 'Hoàn tất' },
    { id: 'ORD20250828', customer: 'Tran Thi B', value: 12000000, status: 'Chờ xử lý' },
    { id: 'ORD20250825', customer: 'Le Van C', value: 8000000, status: 'Đã huỷ' },
    { id: 'ORD20250820', customer: 'Pham Thi D', value: 10000000, status: 'Hoàn tất' },
    { id: 'ORD20250815', customer: 'Hoang Van E', value: 9000000, status: 'Hoàn tất' },
  ];
  return (
    <Card title="Đơn hàng gần đây">
      <div className="tablewrap">
        <table className="table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Giá trị</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o, i) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{o.customer}</td>
                <td>{VND(o.value)}</td>
                <td>{o.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

/* ================= COMMON ================= */

function Card({ title, span, children }) {
  return (
    <div className={`card ${span === "2" ? "card--span2" : ""}`}>
      <div className="card__head">
        <h3 className="card__title">{title}</h3>
      </div>
      {children}
    </div>
  );
}

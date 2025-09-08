import api from "./customize-axios";
// Lấy thống kê hiệu suất sản phẩm theo thương hiệu
export async function getBrandPerformance() {
  const res = await api.get("/api/statistics/products/brand-performance");
  return res?.data?.data ?? [];
}

// Lấy doanh thu hằng ngày
export async function getDailyRevenue() {
  const res = await api.get("/api/statistics/revenue/daily");
  return res?.data?.data ?? [];
}

// Lấy danh sách top khách hàng theo chi tiêu
export async function getTopCustomers(limit = 10) {
  const res = await api.get("/api/statistics/customers/top");
  return res?.data?.data ?? [];
}
// Lấy số liệu thống kê đơn hàng từ API /api/statistics/revenue
export async function getOrderStatistics() {
  const res = await api.get("/api/statistics/revenue");
  return res?.data?.data?.orderStatistics ?? {};
}


export async function getRevenueStatistics() {
  // Luôn trả về res.data.data để đồng nhất với backend
  const res = await api.get("/api/statistics/revenue");
  // Nếu res.data.data tồn tại thì trả về, không thì trả về object rỗng
  return res?.data?.data ?? {};
}
export async function getProductsTopSelling(limit = 10) {
  const res = await api.get("/api/statistics/products/top-selling", { params: { limit } });
  return res?.data?.data ?? [];
}
# 📊 Statistics & Reports API Guide

## Tổng quan

Hệ thống CRM Mobile Store Backend cung cấp các API thống kê toàn diện để phân tích doanh thu, khách hàng và sản phẩm. Tất cả các API đều yêu cầu quyền `ADMIN` hoặc `MANAGER`.

## 🎯 Dashboard Statistics

### Lấy thống kê tổng quan dashboard

```http
GET /api/statistics/dashboard
Authorization: Bearer <token>
```

**Response:**

```json
{
  "status": 200,
  "message": "Dashboard statistics retrieved successfully",
  "data": {
    "generalStats": {
      "totalOrders": 1250,
      "totalCustomers": 850,
      "totalProducts": 120,
      "totalRevenue": 2500000000,
      "totalInventoryValue": 500000000,
      "growthRate": 15.5,
      "period": "This Month"
    },
    "revenueOverview": {
      "todayRevenue": 2500000,
      "thisMonthRevenue": 75000000,
      "thisYearRevenue": 900000000,
      "totalRevenue": 2500000000,
      "revenueGrowthRate": 12.3,
      "averageOrderValue": 2000000,
      "totalOrders": 1250
    },
    "customerOverview": {
      "totalCustomers": 850,
      "newCustomersToday": 5,
      "newCustomersThisMonth": 45,
      "activeCustomers": 800,
      "customerGrowthRate": 8.2,
      "averageOrdersPerCustomer": 1.47,
      "averageCustomerValue": 2941176
    },
    "productOverview": {
      "totalProducts": 120,
      "activeProducts": 115,
      "totalSKUs": 450,
      "lowStockProducts": 12,
      "outOfStockProducts": 3,
      "newProductsThisMonth": 8,
      "stockTurnoverRate": 2.1
    },
    "orderOverview": {
      "totalOrders": 1250,
      "completedOrders": 1100,
      "pendingOrders": 100,
      "cancelledOrders": 50,
      "completionRate": 88.0,
      "cancellationRate": 4.0,
      "totalOrderValue": 2500000000,
      "averageOrderValue": 2000000
    },
    "revenueChart": [...],
    "customerChart": [...],
    "topProducts": [...],
    "topCustomers": [...],
    "brandSummary": [...],
    "alerts": [...]
  }
}
```

## 💰 Revenue Statistics

### 1. Thống kê doanh thu tổng quan

```http
GET /api/statistics/revenue
Authorization: Bearer <token>
```

### 2. Thống kê doanh thu theo khoảng thời gian

```http
GET /api/statistics/revenue/date-range?startDate=2024-01-01&endDate=2024-01-31
Authorization: Bearer <token>
```

### 3. Biểu đồ doanh thu hàng tháng

```http
GET /api/statistics/revenue/monthly
Authorization: Bearer <token>
```

### 4. Biểu đồ doanh thu hàng ngày

```http
GET /api/statistics/revenue/daily
Authorization: Bearer <token>
```

### 5. Top sản phẩm bán chạy theo doanh thu

```http
GET /api/statistics/revenue/top-products?limit=10
Authorization: Bearer <token>
```

**Response mẫu:**

```json
{
  "status": 200,
  "message": "Revenue statistics retrieved successfully",
  "data": {
    "totalRevenue": 2500000000,
    "totalRevenueToday": 2500000,
    "totalRevenueThisMonth": 75000000,
    "totalRevenueThisYear": 900000000,
    "revenueGrowthRate": 0.123,
    "revenueGrowthAmount": 10000000,
    "revenueByPaymentMethod": {
      "CASH": 500000000,
      "BANK_TRANSFER": 800000000,
      "MOMO": 1200000000
    },
    "revenueByBrand": [
      {
        "brandId": 1,
        "brandName": "Samsung",
        "revenue": 1000000000,
        "orderCount": 500,
        "percentage": 40.0
      }
    ],
    "dailyRevenue": [
      {
        "date": "2024-01-01",
        "revenue": 2500000,
        "orderCount": 12,
        "customerCount": 10
      }
    ],
    "monthlyRevenue": [
      {
        "month": "2024-01",
        "revenue": 75000000,
        "orderCount": 375,
        "customerCount": 300,
        "growthRate": 0.15
      }
    ],
    "topSellingProducts": [
      {
        "productId": 1,
        "productName": "Samsung Galaxy S24",
        "brandName": "Samsung",
        "quantitySold": 50,
        "revenue": 50000000,
        "averagePrice": 1000000
      }
    ],
    "orderStatistics": {
      "totalOrders": 1250,
      "completedOrders": 1100,
      "pendingOrders": 100,
      "cancelledOrders": 50,
      "averageOrderValue": 2000000,
      "totalOrderValue": 2500000000,
      "completionRate": 88.0,
      "cancellationRate": 4.0
    }
  }
}
```

## 👥 Customer Statistics

### 1. Thống kê khách hàng tổng quan

```http
GET /api/statistics/customers
Authorization: Bearer <token>
```

### 2. Top khách hàng mua nhiều nhất

```http
GET /api/statistics/customers/top?limit=10
Authorization: Bearer <token>
```

### 3. Biểu đồ tăng trưởng khách hàng

```http
GET /api/statistics/customers/growth
Authorization: Bearer <token>
```

### 4. Phân bố khách hàng theo cấp độ

```http
GET /api/statistics/customers/tier-distribution
Authorization: Bearer <token>
```

**Response mẫu:**

```json
{
  "status": 200,
  "message": "Customer statistics retrieved successfully",
  "data": {
    "totalCustomers": 850,
    "activeCustomers": 800,
    "newCustomersToday": 5,
    "newCustomersThisMonth": 45,
    "newCustomersThisYear": 200,
    "customerGrowthRate": 8.2,
    "customerGrowthAmount": 15,
    "customersByTier": {
      "BRONZE": 300,
      "SILVER": 400,
      "GOLD": 120,
      "PLATINUM": 30
    },
    "monthlyCustomerGrowth": [
      {
        "month": "2024-01",
        "newCustomers": 45,
        "totalCustomers": 850,
        "growthRate": 5.6
      }
    ],
    "topCustomers": [
      {
        "customerId": 1,
        "customerName": "Nguyễn Văn A",
        "phone": "0123456789",
        "email": "nguyenvana@email.com",
        "tier": "PLATINUM",
        "totalOrders": 25,
        "totalSpent": 50000000,
        "averageOrderValue": 2000000,
        "lastOrderDate": "2024-01-15"
      }
    ],
    "dailyNewCustomers": [
      {
        "date": "2024-01-01",
        "newCustomers": 5,
        "totalCustomers": 850
      }
    ],
    "interactionStats": {
      "totalInteractions": 1500,
      "interactionsToday": 25,
      "interactionsThisMonth": 300,
      "interactionsByType": {
        "CALL": 800,
        "EMAIL": 400,
        "VISIT": 300
      },
      "averageInteractionsPerCustomer": 1.8,
      "customersWithInteractions": 600
    },
    "loyaltyStats": {
      "totalLoyaltyMembers": 500,
      "activeLoyaltyMembers": 450,
      "totalPointsEarned": 1000000,
      "totalPointsRedeemed": 300000,
      "currentPointsBalance": 700000,
      "membersByTier": {
        "BRONZE": 200,
        "SILVER": 150,
        "GOLD": 80,
        "PLATINUM": 20
      },
      "pointsEarnedThisMonth": 50000,
      "pointsRedeemedThisMonth": 15000
    }
  }
}
```

## 📦 Product Statistics

### 1. Thống kê sản phẩm tổng quan

```http
GET /api/statistics/products
Authorization: Bearer <token>
```

### 2. Top sản phẩm bán chạy

```http
GET /api/statistics/products/top-selling?limit=10
Authorization: Bearer <token>
```

### 3. Sản phẩm bán ít

```http
GET /api/statistics/products/low-selling?limit=10
Authorization: Bearer <token>
```

### 4. Thống kê hiệu suất theo thương hiệu

```http
GET /api/statistics/products/brand-performance
Authorization: Bearer <token>
```

### 5. Thống kê hiệu suất theo danh mục

```http
GET /api/statistics/products/category-performance
Authorization: Bearer <token>
```

### 6. Cảnh báo tồn kho

```http
GET /api/statistics/products/inventory-alerts
Authorization: Bearer <token>
```

**Response mẫu:**

```json
{
  "status": 200,
  "message": "Product statistics retrieved successfully",
  "data": {
    "totalProducts": 120,
    "activeProducts": 115,
    "totalSKUs": 450,
    "activeSKUs": 420,
    "totalBrands": 15,
    "activeBrands": 12,
    "inventoryStats": {
      "totalStockItems": 1000,
      "inStockItems": 850,
      "lowStockItems": 100,
      "outOfStockItems": 50,
      "totalInventoryValue": 500000000,
      "averageInventoryValue": 500000,
      "totalUnitsInStock": 1000,
      "totalUnitsSold": 2000,
      "stockTurnoverRate": 2.0
    },
    "topSellingProducts": [
      {
        "productId": 1,
        "productName": "Samsung Galaxy S24",
        "brandName": "Samsung",
        "category": "SMARTPHONE",
        "quantitySold": 50,
        "revenue": 50000000,
        "averagePrice": 1000000,
        "orderCount": 50,
        "marketShare": 25.0,
        "lastSoldDate": "2024-01-15"
      }
    ],
    "lowSellingProducts": [
      {
        "productId": 2,
        "productName": "iPhone 15 Pro Max",
        "brandName": "Apple",
        "category": "SMARTPHONE",
        "quantitySold": 2,
        "revenue": 20000000,
        "daysSinceLastSale": 30,
        "currentStock": 5,
        "stockValue": 50000000
      }
    ],
    "brandStats": [
      {
        "brandId": 1,
        "brandName": "Samsung",
        "productCount": 30,
        "skuCount": 120,
        "totalSold": 200,
        "totalRevenue": 200000000,
        "averagePrice": 1000000,
        "marketShare": 40.0,
        "activeProducts": 28,
        "inactiveProducts": 2
      }
    ],
    "categoryStats": [
      {
        "category": "SMARTPHONE",
        "productCount": 80,
        "skuCount": 300,
        "totalSold": 500,
        "totalRevenue": 500000000,
        "averagePrice": 1000000,
        "marketShare": 60.0,
        "activeProducts": 75
      }
    ],
    "priceStats": {
      "highestPrice": 50000000,
      "lowestPrice": 2000000,
      "averagePrice": 10000000,
      "medianPrice": 8000000,
      "productsByPriceRange": {
        "0-5000000": 50,
        "5000000-10000000": 200,
        "10000000-20000000": 150,
        "20000000+": 50
      },
      "totalValue": 5000000000
    },
    "newProducts": [
      {
        "productId": 3,
        "productName": "iPhone 16",
        "brandName": "Apple",
        "category": "SMARTPHONE",
        "createdDate": "2024-01-10",
        "quantitySold": 10,
        "revenue": 10000000,
        "currentStock": 20,
        "status": "ACTIVE"
      }
    ],
    "lowStockProducts": [
      {
        "productId": 4,
        "productName": "Samsung Galaxy A54",
        "brandName": "Samsung",
        "skuCode": "SAM-A54-128GB",
        "currentStock": 5,
        "minimumStock": 10,
        "reorderLevel": 15,
        "unitPrice": 8000000,
        "stockValue": 40000000,
        "daysUntilOutOfStock": 7
      }
    ],
    "outOfStockProducts": [
      {
        "productId": 5,
        "productName": "iPhone 14",
        "brandName": "Apple",
        "skuCode": "IPH-14-256GB",
        "daysOutOfStock": 15,
        "unitPrice": 20000000,
        "lastSoldQuantity": 2,
        "lastSoldDate": "2024-01-01",
        "status": "OUT_OF_STOCK"
      }
    ]
  }
}
```

## 🔄 Comparative Statistics

### So sánh thống kê giữa các kỳ

```http
GET /api/statistics/compare/periods?period1Start=2024-01-01&period1End=2024-01-31&period2Start=2024-02-01&period2End=2024-02-29
Authorization: Bearer <token>
```

## 🔐 Authentication

Tất cả các API đều yêu cầu:

- **Authorization Header**: `Bearer <JWT_TOKEN>`
- **Permissions**: `ADMIN` hoặc `MANAGER` role

## 📝 Error Handling

Tất cả API đều trả về response theo format chuẩn:

**Success Response:**

```json
{
  "status": 200,
  "message": "Success message",
  "data": { ... }
}
```

**Error Response:**

```json
{
  "status": 400,
  "message": "Error message",
  "data": null
}
```

## 🚀 Usage Examples

### 1. Lấy dashboard cho admin

```bash
curl -X GET "http://localhost:8080/api/statistics/dashboard" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### 2. Lấy thống kê doanh thu tháng này

```bash
curl -X GET "http://localhost:8080/api/statistics/revenue/monthly" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### 3. Lấy top 5 khách hàng mua nhiều nhất

```bash
curl -X GET "http://localhost:8080/api/statistics/customers/top?limit=5" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### 4. Kiểm tra cảnh báo tồn kho

```bash
curl -X GET "http://localhost:8080/api/statistics/products/inventory-alerts" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

## 📊 Performance Notes

- Tất cả API đều được tối ưu hóa với pagination
- Sử dụng database indexing cho các query phức tạp
- Cache được áp dụng cho các thống kê không thay đổi thường xuyên
- Response time trung bình: < 500ms

## 🔧 Customization

Các API có thể được tùy chỉnh thêm:

- Thêm filters theo thời gian
- Thêm grouping theo các tiêu chí khác
- Thêm sorting options
- Thêm export functionality (CSV, Excel, PDF)

---

**Lưu ý**: Đây là các API mẫu. Trong thực tế, một số method trong StatisticsService cần được implement đầy đủ dựa trên business logic cụ thể của hệ thống.


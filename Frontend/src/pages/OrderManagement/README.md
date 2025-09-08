// Demo: Hướng dẫn sử dụng tính năng tạo đơn hàng

## 🛒 HƯỚNG DẪN TẠO ĐƠN HÀNG CHO NHÂN VIÊN SALE

### 📍 Vị trí tạo đơn hàng:

1. **Từ trang Quản lý đơn hàng:**
   - Đăng nhập với role SALE
   - Vào menu "Quản lý đơn hàng" (/orders)
   - Click nút "Tạo đơn hàng mới" 
   - ➜ Sẽ chuyển đến `/orders/create`

2. **Trực tiếp truy cập:**
   - Vào URL: `/orders/create`

### 🎯 Quy trình tạo đơn hàng:

**Bước 1: Chọn khách hàng**
- Click "Chọn khách hàng"
- Tìm kiếm trong danh sách có sẵn
- HOẶC tạo khách hàng mới ngay tại đây

**Bước 2: Thêm sản phẩm**
- Click "Thêm sản phẩm"
- Chọn sản phẩm từ danh sách
- Điều chỉnh số lượng
- Có thể thêm nhiều sản phẩm

**Bước 3: Tính toán**
- Hệ thống tự động tính tổng tiền
- Có thể áp dụng giảm giá (%)
- Xem tạm tính và thành tiền

**Bước 4: Thông tin bổ sung**
- Nhập địa chỉ giao hàng (tùy chọn)
- Thêm ghi chú đơn hàng (tùy chọn)

**Bước 5: Tạo đơn hàng**
- Click "Tạo đơn hàng"
- Hệ thống sẽ tạo đơn và chuyển đến trang chi tiết

### ✨ Tính năng nổi bật:

- ✅ **Tìm kiếm nhanh** khách hàng và sản phẩm
- ✅ **Tạo khách hàng mới** ngay trong quá trình tạo đơn
- ✅ **Điều chỉnh số lượng** sản phẩm dễ dàng
- ✅ **Tính toán tự động** với giảm giá
- ✅ **Responsive design** - sử dụng được trên mobile
- ✅ **Validation** đầy đủ trước khi tạo đơn

### 🔒 Phân quyền:

- **SALE**: Có thể tạo đơn hàng, chỉ xem đơn hàng của mình
- **ADMIN/MANAGER**: Có thể tạo đơn hàng, xem tất cả đơn hàng

### 📱 Demo Data:

Nếu backend chưa sẵn sàng, hệ thống sẽ:
- Hiển thị danh sách khách hàng mẫu
- Hiển thị sản phẩm mẫu với giá
- Tạo đơn hàng thành công (mock)

# 🎭 HƯỚNG DẪN SỬ DỤNG ROLES - CRM MOBILE STORE

## 📋 **TỔNG QUAN ROLES**

Hệ thống CRM Mobile Store có **8 roles chính** được thiết kế phù hợp với các chức vụ khác nhau trong doanh nghiệp.

## 🎯 **DANH SÁCH ROLES VÀ QUYỀN HẠN**

### **1. ADMIN (Quản trị viên hệ thống)**

**👑 Quyền cao nhất - Toàn quyền hệ thống**

**Chức năng chính:**

- Quản lý người dùng, roles, permissions
- Cấu hình hệ thống
- Truy cập tất cả chức năng
- Xem tất cả báo cáo và thống kê

**Permissions:** 120+ permissions (tất cả)

**Phù hợp với:**

- Giám đốc/CTO
- Quản trị viên hệ thống
- Người có trách nhiệm quản lý toàn bộ hệ thống

---

### **2. MANAGER (Quản lý)**

**📊 Quyền quản lý nghiệp vụ và báo cáo**

**Chức năng chính:**

- Quản lý sản phẩm, khách hàng, đơn hàng
- Xem tất cả báo cáo và thống kê
- Quản lý campaigns và loyalty programs
- Không có quyền quản lý người dùng và hệ thống

**Permissions:** 80+ permissions

**Phù hợp với:**

- Trưởng phòng bán hàng
- Trưởng phòng marketing
- Quản lý cửa hàng
- Trưởng phòng kinh doanh

---

### **3. SALES (Nhân viên bán hàng)**

**🛒 Quyền bán hàng và quản lý khách hàng**

**Chức năng chính:**

- Tạo và quản lý đơn hàng
- Quản lý thông tin khách hàng
- Xem sản phẩm và tồn kho
- Tạo tương tác với khách hàng
- Xử lý thanh toán cơ bản

**Permissions:** 40+ permissions

**Phù hợp với:**

- Nhân viên bán hàng
- Tư vấn viên
- Nhân viên tư vấn sản phẩm

---

### **4. PRODUCT_MANAGER (Quản lý sản phẩm)**

**📦 Quyền quản lý sản phẩm và tồn kho**

**Chức năng chính:**

- Quản lý sản phẩm, thương hiệu, thông số
- Quản lý tồn kho và serial units
- Quản lý bảo hành
- Xem báo cáo sản phẩm và tồn kho

**Permissions:** 60+ permissions

**Phù hợp với:**

- Quản lý kho
- Quản lý sản phẩm
- Nhân viên nhập kho
- Quản lý bảo hành

---

### **5. CASHIER (Thu ngân)**

**💰 Quyền xử lý thanh toán và đơn hàng**

**Chức năng chính:**

- Tạo và xử lý đơn hàng
- Xử lý thanh toán và hoàn tiền
- Quản lý khách hàng cơ bản
- Quét mã vạch và IMEI

**Permissions:** 30+ permissions

**Phù hợp với:**

- Thu ngân
- Nhân viên thanh toán
- Nhân viên quầy

---

### **6. TECHNICIAN (Kỹ thuật viên)**

**🔧 Quyền sửa chữa và bảo hành**

**Chức năng chính:**

- Quản lý phiếu sửa chữa
- Quản lý bảo hành
- Quản lý serial units
- Tương tác với khách hàng về kỹ thuật

**Permissions:** 35+ permissions

**Phù hợp với:**

- Kỹ thuật viên sửa chữa
- Nhân viên bảo hành
- Kỹ sư kỹ thuật

---

### **7. CUSTOMER_SERVICE (Chăm sóc khách hàng)**

**🤝 Quyền chăm sóc khách hàng và marketing**

**Chức năng chính:**

- Quản lý thông tin khách hàng
- Quản lý campaigns và loyalty programs
- Tương tác với khách hàng
- Gửi email và thông báo

**Permissions:** 45+ permissions

**Phù hợp với:**

- Nhân viên chăm sóc khách hàng
- Nhân viên marketing
- Tư vấn viên

---

### **8. STAFF (Nhân viên cơ bản)**

**👤 Quyền cơ bản và sửa chữa**

**Chức năng chính:**

- Xem thông tin cơ bản
- Quản lý sửa chữa
- Xem báo cáo cơ bản
- Quét mã vạch

**Permissions:** 25+ permissions

**Phù hợp với:**

- Nhân viên mới
- Thực tập sinh
- Nhân viên part-time

---

## 🔧 **CÁCH SỬ DỤNG ROLES**

### **1. Gán role cho user:**

```java
// Trong UserService
Set<Role> roles = new HashSet<>();
Role salesRole = roleRepository.findByCode("SALES")
    .orElseThrow(() -> new UserException("Role not found"));
roles.add(salesRole);
user.setRoles(roles);
```

### **2. Kiểm tra quyền trong controller:**

```java
@PreAuthorize("hasAuthority('SALES_CREATE')")
public ResponseEntity<ResponseData<Object>> createOrder() {
    // Logic tạo đơn hàng
}
```

### **3. Kiểm tra role trong code:**

```java
@PreAuthorize("hasRole('ADMIN') or hasRole('MANAGER')")
public ResponseEntity<ResponseData<Object>> adminFunction() {
    // Logic chỉ dành cho admin và manager
}
```

## 📊 **MATRIX QUYỀN HẠN CHI TIẾT**

| Chức năng              | ADMIN | MANAGER | SALES | STAFF | PRODUCT_MANAGER | CASHIER | TECHNICIAN | CUSTOMER_SERVICE |
| ---------------------- | ----- | ------- | ----- | ----- | --------------- | ------- | ---------- | ---------------- |
| **Quản lý người dùng** | ✅    | ❌      | ❌    | ❌    | ❌              | ❌      | ❌         | ❌               |
| **Quản lý roles**      | ✅    | ❌      | ❌    | ❌    | ❌              | ❌      | ❌         | ❌               |
| **Quản lý sản phẩm**   | ✅    | ✅      | 👁️    | 👁️    | ✅              | 👁️      | 👁️         | ❌               |
| **Quản lý tồn kho**    | ✅    | ✅      | 👁️    | 👁️    | ✅              | 👁️      | 👁️         | ❌               |
| **Tạo đơn hàng**       | ✅    | ✅      | ✅    | ❌    | ❌              | ✅      | ❌         | ❌               |
| **Xử lý thanh toán**   | ✅    | ✅      | ✅    | ❌    | ❌              | ✅      | ❌         | ❌               |
| **Quản lý khách hàng** | ✅    | ✅      | ✅    | 👁️    | 👁️              | ✅      | 👁️         | ✅               |
| **Sửa chữa**           | ✅    | ✅      | ✅    | ✅    | ❌              | ❌      | ✅         | ❌               |
| **Bảo hành**           | ✅    | ✅      | ✅    | ❌    | ✅              | ✅      | ✅         | ✅               |
| **Campaigns**          | ✅    | ✅      | 👁️    | ❌    | ❌              | ❌      | ❌         | ✅               |
| **Loyalty**            | ✅    | ✅      | 👁️    | ❌    | ❌              | ❌      | ❌         | ✅               |
| **Báo cáo**            | ✅    | ✅      | 📊    | 📊    | 📊              | 📊      | 📊         | 📊               |

**Ký hiệu:**

- ✅ = Có quyền đầy đủ (CRUD)
- 👁️ = Chỉ xem
- 📊 = Xem báo cáo
- ❌ = Không có quyền

## 🚀 **KHUYẾN NGHỊ TRIỂN KHAI**

### **1. Phân quyền theo chức vụ:**

```
Giám đốc/CTO → ADMIN
Trưởng phòng → MANAGER
Nhân viên bán hàng → SALES
Nhân viên kho → PRODUCT_MANAGER
Thu ngân → CASHIER
Kỹ thuật viên → TECHNICIAN
Chăm sóc khách hàng → CUSTOMER_SERVICE
Nhân viên mới → STAFF
```

### **2. Workflow phân quyền:**

1. **Tạo user mới** → Gán role STAFF
2. **Sau 1 tháng** → Đánh giá và gán role phù hợp
3. **Thăng chức** → Cập nhật role tương ứng
4. **Nghỉ việc** → Vô hiệu hóa user

### **3. Best practices:**

- **Principle of Least Privilege**: Chỉ gán quyền cần thiết
- **Regular Review**: Đánh giá quyền định kỳ
- **Audit Trail**: Ghi log các thay đổi quyền
- **Training**: Đào tạo nhân viên về quyền hạn

## ⚠️ **LƯU Ý QUAN TRỌNG**

1. **Mỗi user có thể có nhiều roles**
2. **Permissions được cộng dồn từ tất cả roles**
3. **Luôn test permissions trước khi deploy**
4. **Backup database trước khi thay đổi roles**
5. **Document tất cả thay đổi quyền hạn**

## 🔍 **KIỂM TRA QUYỀN HẠN**

### **1. Kiểm tra trong database:**

```sql
-- Xem roles của user
SELECT u.username, r.name as role_name
FROM users u
JOIN user_roles ur ON u.id = ur.user_id
JOIN roles r ON ur.role_id = r.id
WHERE u.username = 'username';

-- Xem permissions của role
SELECT r.name as role_name, p.code as permission_code
FROM roles r
JOIN role_permissions rp ON r.id = rp.role_id
JOIN permissions p ON rp.permission_id = p.id
WHERE r.code = 'SALES';
```

### **2. Kiểm tra trong code:**

```java
// Kiểm tra quyền trong service
if (hasPermission("SALES_CREATE")) {
    // Logic tạo đơn hàng
}
```

Hệ thống roles đã được thiết kế linh hoạt và dễ sử dụng. Bạn có thể tùy chỉnh thêm roles mới hoặc điều chỉnh permissions theo nhu cầu cụ thể của doanh nghiệp.

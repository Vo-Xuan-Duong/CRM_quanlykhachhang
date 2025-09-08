# 🔐 HƯỚNG DẪN SỬ DỤNG PERMISSION SYSTEM

## 📋 **Tổng quan**

Hệ thống phân quyền CRM Mobile Store sử dụng **Authority-based permissions** với Spring Security. Mỗi người dùng có thể có nhiều vai trò (roles), và mỗi vai trò có nhiều quyền hạn (permissions).

## 🏗️ **Cấu trúc hệ thống**

```
User → User_Roles → Role → Role_Permissions → Permission
```

## 🎯 **Cách sử dụng trong Controller**

### **1. Import cần thiết**

```java
import org.springframework.security.access.prepost.PreAuthorize;
```

### **2. Cú pháp sử dụng**

```java
@PreAuthorize("hasAuthority('PERMISSION_CODE')")
public ResponseEntity<ResponseData<Object>> methodName() {
    // Logic xử lý
}
```

### **3. Ví dụ thực tế**

#### **VariantController:**

```java
@PostMapping
@PreAuthorize("hasAuthority('VARIANT_CREATE')")
public ResponseEntity<ResponseData<SKUResponse>> createSKU(@Valid @RequestBody SKURequest sku) {
    // Tạo variant mới
}

@GetMapping("/{id}")
@PreAuthorize("hasAuthority('VARIANT_VIEW')")
public ResponseEntity<ResponseData<SKUResponse>> getSKUById(@PathVariable Long id) {
    // Xem variant
}

@PutMapping("/{id}")
@PreAuthorize("hasAuthority('VARIANT_UPDATE')")
public ResponseEntity<ResponseData<SKUResponse>> updateSKU(@PathVariable Long id, @Valid @RequestBody SKURequest sku) {
    // Cập nhật variant
}

@PutMapping("/{id}/activate")
@PreAuthorize("hasAuthority('VARIANT_ACTIVATE')")
public ResponseEntity<ResponseData<Void>> activateSKU(@PathVariable Long id) {
    // Kích hoạt variant
}
```

#### **SalesOrderController:**

```java
@PostMapping
@PreAuthorize("hasAuthority('SALES_CREATE')")
public ResponseEntity<ResponseData<PaymentResponseDTO>> createOrder(@Valid @RequestBody SalesOrderRequest request) {
    // Tạo đơn hàng
}

@GetMapping
@PreAuthorize("hasAuthority('SALES_VIEW')")
public ResponseEntity<ResponseData<Page<SalesOrderResponse>>> getAllOrders(@PageableDefault Pageable pageable) {
    // Xem danh sách đơn hàng
}

@PutMapping("/{id}/confirm")
@PreAuthorize("hasAuthority('SALES_CONFIRM')")
public ResponseEntity<ResponseData<SalesOrderResponse>> confirmOrder(@PathVariable Long id) {
    // Xác nhận đơn hàng
}
```

## 🔧 **Cách thêm permission cho endpoint mới**

### **Bước 1: Xác định permission cần thiết**

- Xem danh sách permission trong `PERMISSION_LIST.md`
- Chọn permission phù hợp với chức năng

### **Bước 2: Thêm annotation**

```java
@PreAuthorize("hasAuthority('PERMISSION_CODE')")
```

### **Bước 3: Kiểm tra permission đã được gán cho role**

- Đảm bảo permission đã được gán cho role phù hợp
- Kiểm tra trong database hoặc script `init_permissions.sql`

## 📊 **Mapping Permission theo chức năng**

### **CRUD Operations:**

| Action    | Permission Pattern | Example                             |
| --------- | ------------------ | ----------------------------------- |
| View/Read | `{MODULE}_VIEW`    | `PRODUCT_VIEW`, `CUSTOMER_VIEW`     |
| Create    | `{MODULE}_CREATE`  | `PRODUCT_CREATE`, `CUSTOMER_CREATE` |
| Update    | `{MODULE}_UPDATE`  | `PRODUCT_UPDATE`, `CUSTOMER_UPDATE` |
| Delete    | `{MODULE}_DELETE`  | `PRODUCT_DELETE`, `CUSTOMER_DELETE` |

### **Special Actions:**

| Action     | Permission Pattern    | Example                                     |
| ---------- | --------------------- | ------------------------------------------- |
| Activate   | `{MODULE}_ACTIVATE`   | `VARIANT_ACTIVATE`, `WARRANTY_ACTIVATE`     |
| Deactivate | `{MODULE}_DEACTIVATE` | `VARIANT_DEACTIVATE`, `WARRANTY_DEACTIVATE` |
| Process    | `{MODULE}_PROCESS`    | `PAYMENT_PROCESS`                           |
| Confirm    | `{MODULE}_CONFIRM`    | `SALES_CONFIRM`                             |
| Cancel     | `{MODULE}_CANCEL`     | `SALES_CANCEL`                              |

## 🚨 **Lưu ý quan trọng**

### **1. SecurityConfig đã được sửa:**

```java
// Trước (KHÔNG AN TOÀN):
.anyRequest().permitAll()

// Sau (AN TOÀN):
.anyRequest().authenticated()
```

### **2. Tất cả endpoint cần có permission:**

- Không có endpoint nào được phép truy cập mà không có permission
- Chỉ có `/auth/**`, `/public/**`, và Swagger UI được phép

### **3. Permission naming convention:**

- Sử dụng UPPER_CASE
- Format: `{MODULE}_{ACTION}`
- Ví dụ: `PRODUCT_VIEW`, `SALES_CREATE`, `USER_UPDATE`

## 🔍 **Kiểm tra permission**

### **1. Kiểm tra trong database:**

```sql
-- Xem tất cả permissions
SELECT * FROM permissions ORDER BY module, code;

-- Xem permissions của role
SELECT r.name as role_name, p.code as permission_code, p.name as permission_name
FROM roles r
JOIN role_permissions rp ON r.id = rp.role_id
JOIN permissions p ON rp.permission_id = p.id
WHERE r.code = 'ADMIN'
ORDER BY p.module, p.code;

-- Xem roles của user
SELECT u.username, r.name as role_name
FROM users u
JOIN user_roles ur ON u.id = ur.user_id
JOIN roles r ON ur.role_id = r.id
WHERE u.username = 'admin';
```

### **2. Kiểm tra trong code:**

```java
// Trong service hoặc controller
@PreAuthorize("hasAuthority('PERMISSION_CODE')")
public void methodName() {
    // Logic
}
```

## 🛠️ **Troubleshooting**

### **1. Lỗi "Access Denied":**

- Kiểm tra user có role phù hợp không
- Kiểm tra role có permission cần thiết không
- Kiểm tra permission code có đúng không

### **2. Lỗi "Permission not found":**

- Kiểm tra permission đã được tạo trong database chưa
- Chạy script `init_permissions.sql`

### **3. Lỗi "Role not found":**

- Kiểm tra role đã được tạo chưa
- Kiểm tra user đã được gán role chưa

## 📝 **Checklist khi thêm endpoint mới**

- [ ] Xác định permission cần thiết
- [ ] Thêm `@PreAuthorize` annotation
- [ ] Kiểm tra permission đã được gán cho role phù hợp
- [ ] Test với user có role khác nhau
- [ ] Cập nhật documentation nếu cần

## 🎯 **Best Practices**

1. **Sử dụng permission cụ thể:** Thay vì `hasRole('ADMIN')`, sử dụng `hasAuthority('SPECIFIC_PERMISSION')`

2. **Nhóm permission theo module:** Dễ quản lý và hiểu

3. **Kiểm tra permission trước khi code:** Đảm bảo permission đã tồn tại

4. **Test với nhiều role:** Đảm bảo permission hoạt động đúng với tất cả role

5. **Document permission:** Ghi chú permission được sử dụng cho từng endpoint

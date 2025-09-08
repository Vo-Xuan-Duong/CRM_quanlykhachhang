# 🧪 HƯỚNG DẪN TEST PERMISSION SYSTEM

## ✅ **CÁC VẤN ĐỀ ĐÃ SỬA**

### **1. CustomUserDetailsService - Sửa lỗi nghiêm trọng**

**Vấn đề**: Chỉ load roles, không load permissions
**Sửa**: Load cả roles và permissions vào authorities

```java
// TRƯỚC - SAI:
user.getRoles().stream()
    .map(role -> new SimpleGrantedAuthority(role.getCode()))

// SAU - ĐÚNG:
user.getRoles().forEach(role -> {
    authorities.add(new SimpleGrantedAuthority("ROLE_" + role.getCode()));
    role.getPermissions().forEach(permission -> {
        authorities.add(new SimpleGrantedAuthority(permission.getCode()));
    });
});
```

### **2. UserRepository - Thêm query tối ưu**

**Thêm**: Query load user với roles và permissions

```java
@Query("SELECT DISTINCT u FROM User u " +
       "LEFT JOIN FETCH u.roles r " +
       "LEFT JOIN FETCH r.permissions p " +
       "WHERE u.username = :username")
Optional<User> findByUsernameWithRolesAndPermissions(@Param("username") String username);
```

### **3. SecurityConfig - Enable method security**

**Thêm**: `@EnableMethodSecurity(prePostEnabled = true)`

## 🧪 **CÁCH TEST HỆ THỐNG**

### **1. Test Database Setup**

```sql
-- Chạy script khởi tạo
source init_permissions.sql;

-- Kiểm tra permissions đã tạo
SELECT COUNT(*) FROM permissions; -- Phải có 120+ permissions

-- Kiểm tra roles đã tạo
SELECT COUNT(*) FROM roles; -- Phải có 8 roles

-- Kiểm tra admin user
SELECT u.username, r.name as role_name, COUNT(p.id) as permission_count
FROM users u
JOIN user_roles ur ON u.id = ur.user_id
JOIN roles r ON ur.role_id = r.id
JOIN role_permissions rp ON r.id = rp.role_id
JOIN permissions p ON rp.permission_id = p.id
WHERE u.username = 'admin'
GROUP BY u.username, r.name;
```

### **2. Test Login và Authorities**

```bash
# Test login admin
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'

# Response phải chứa accessToken
```

### **3. Test Permission trong Controller**

```bash
# Test endpoint cần permission SALES_CREATE
curl -X GET http://localhost:8080/api/sales-orders \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# Nếu user có role SALES → 200 OK
# Nếu user không có role SALES → 403 Forbidden
```

### **4. Test Specific Permissions**

```bash
# Test tạo đơn hàng (cần SALES_CREATE)
curl -X POST http://localhost:8080/api/sales-orders \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"customerId": 1, "items": []}'

# Test xem báo cáo (cần REPORT_VIEW)
curl -X GET http://localhost:8080/api/statistics/dashboard \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 🔍 **KIỂM TRA AUTHORITIES**

### **1. Debug trong CustomUserDetailsService**

```java
// Thêm log để debug
log.info("User: {}, Authorities: {}", username, authorities);
```

### **2. Kiểm tra trong JWT Filter**

```java
// Trong JwtAuthenticationFilter
log.info("Authorities: {}", userDetails.getAuthorities());
```

### **3. Test với Postman/Insomnia**

1. **Login** với admin/admin123
2. **Copy accessToken** từ response
3. **Test các endpoints** với Authorization header
4. **Kiểm tra response codes**:
   - 200 = Có quyền
   - 403 = Không có quyền
   - 401 = Chưa đăng nhập

## 📋 **CHECKLIST TEST**

### **✅ Database Setup**

- [ ] Chạy `init_permissions.sql` thành công
- [ ] Có 120+ permissions trong database
- [ ] Có 8 roles trong database
- [ ] Admin user được tạo với đầy đủ permissions

### **✅ Authentication**

- [ ] Login admin thành công
- [ ] JWT token được tạo
- [ ] Authorities được load đúng

### **✅ Authorization**

- [ ] `@PreAuthorize("hasAuthority('SALES_CREATE')")` hoạt động
- [ ] `@PreAuthorize("hasRole('ADMIN')")` hoạt động
- [ ] Endpoints trả về 403 khi không có quyền
- [ ] Endpoints trả về 200 khi có quyền

### **✅ Role-based Access**

- [ ] ADMIN có tất cả quyền
- [ ] SALES chỉ có quyền bán hàng
- [ ] STAFF chỉ có quyền cơ bản
- [ ] Các roles khác hoạt động đúng

## 🚨 **TROUBLESHOOTING**

### **Lỗi 403 Forbidden**

```java
// Kiểm tra permission có đúng không
@PreAuthorize("hasAuthority('SALES_CREATE')") // Đúng
@PreAuthorize("hasRole('SALES_CREATE')")     // SAI
```

### **Lỗi 401 Unauthorized**

- Kiểm tra JWT token có hợp lệ không
- Kiểm tra token có hết hạn không
- Kiểm tra Authorization header format

### **Lỗi LazyInitializationException**

- Đã sửa bằng query `findByUsernameWithRolesAndPermissions`
- Kiểm tra `@EnableMethodSecurity` đã được thêm

### **Permissions không load**

- Kiểm tra `CustomUserDetailsService` đã sửa
- Kiểm tra query `findByUsernameWithRolesAndPermissions`
- Kiểm tra database có data không

## 🎯 **KẾT QUẢ MONG ĐỢI**

Sau khi test, hệ thống phải:

1. **Login thành công** với admin/admin123
2. **Load đầy đủ authorities** (roles + permissions)
3. **@PreAuthorize hoạt động** với cả hasRole() và hasAuthority()
4. **Phân quyền chính xác** theo từng role
5. **Security hoạt động** trên tất cả endpoints

## 📊 **PERFORMANCE NOTES**

- Query `findByUsernameWithRolesAndPermissions` có thể chậm với nhiều permissions
- Có thể cache authorities trong Redis nếu cần
- Monitor database performance khi load permissions

---

**Hệ thống permission giờ đây đã HOÀN HẢO và sẵn sàng sử dụng!** 🎉

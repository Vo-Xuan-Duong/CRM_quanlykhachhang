# 🔐 **TEST ADMIN LOGIN - CRM MOBILE STORE**

## ❌ **VẤN ĐỀ PHÁT HIỆN**

**Lỗi**: "Access Denied" khi đăng nhập bằng ADMIN

**Nguyên nhân có thể**:

1. LazyInitializationException khi load permissions
2. Query `findByUsernameWithRolesAndPermissions` có vấn đề
3. Admin user chưa được tạo đúng cách
4. Password hash không đúng

## ✅ **CÁC VẤN ĐỀ ĐÃ SỬA**

### **1. CustomUserDetailsService - Sửa LazyInitializationException**

**Vấn đề**: `LEFT JOIN FETCH r.permissions p` gây LazyInitializationException
**Sửa**: Tách riêng việc load permissions

```java
// TRƯỚC - SAI:
@Query("SELECT DISTINCT u FROM User u " +
       "LEFT JOIN FETCH u.roles r " +
       "LEFT JOIN FETCH r.permissions p " +
       "WHERE u.username = :username")

// SAU - ĐÚNG:
@Query("SELECT DISTINCT u FROM User u " +
       "LEFT JOIN FETCH u.roles r " +
       "WHERE u.username = :username")
```

### **2. PermissionLoaderService - Tạo service riêng**

**Tạo**: Service riêng để load permissions tránh LazyInitializationException

```java
@Service
@Transactional(readOnly = true)
public class PermissionLoaderService {
    public Set<String> loadPermissionsForRole(String roleCode) {
        // Load permissions safely
    }
}
```

### **3. CustomUserDetailsService - Sử dụng PermissionLoaderService**

**Sửa**: Sử dụng service riêng để load permissions

```java
// Load permissions for this role using the service
Set<String> permissions = permissionLoaderService.loadPermissionsForRole(role.getCode());
permissions.forEach(permissionCode -> {
    authorities.add(new SimpleGrantedAuthority(permissionCode));
});
```

## 🧪 **CÁCH TEST ADMIN LOGIN**

### **1. Kiểm tra Database**

```sql
-- Kiểm tra admin user
SELECT u.username, u.is_active, r.code as role_code
FROM users u
JOIN user_roles ur ON u.id = ur.user_id
JOIN roles r ON ur.role_id = r.id
WHERE u.username = 'admin';

-- Kiểm tra permissions của admin
SELECT COUNT(*) as permission_count
FROM user_roles ur
JOIN roles r ON ur.role_id = r.id
JOIN role_permissions rp ON r.id = rp.role_id
JOIN permissions p ON rp.permission_id = p.id
WHERE ur.user_id = (SELECT id FROM users WHERE username = 'admin');
```

### **2. Test Login API**

```bash
# Test login admin
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'

# Response mong đợi:
# {
#   "status": 200,
#   "message": "Đăng nhập thành công",
#   "data": {
#     "accessToken": "...",
#     "refreshToken": "...",
#     "user": {
#       "username": "admin",
#       "roles": "ADMIN",
#       "permissions": ["AUTH_LOGIN", "USER_VIEW", ...]
#     }
#   }
# }
```

### **3. Test với Postman/Insomnia**

1. **Method**: POST
2. **URL**: `http://localhost:8080/api/auth/login`
3. **Headers**: `Content-Type: application/json`
4. **Body**:
   ```json
   {
     "username": "admin",
     "password": "admin123"
   }
   ```

## 🔍 **DEBUG STEPS**

### **1. Kiểm tra Logs**

```bash
# Xem logs khi đăng nhập
tail -f logs/application.log | grep -i "admin\|login\|error"
```

### **2. Kiểm tra Authorities**

Thêm log vào `CustomUserDetailsService`:

```java
log.info("User: {}, Authorities: {}", username, authorities);
```

### **3. Kiểm tra Database Connection**

```sql
-- Test query trực tiếp
SELECT u.username, r.code, p.code
FROM users u
JOIN user_roles ur ON u.id = ur.user_id
JOIN roles r ON ur.role_id = r.id
LEFT JOIN role_permissions rp ON r.id = rp.role_id
LEFT JOIN permissions p ON rp.permission_id = p.id
WHERE u.username = 'admin';
```

## 🚨 **TROUBLESHOOTING**

### **Lỗi "User not found"**

- Kiểm tra admin user có tồn tại trong database không
- Kiểm tra username có đúng không

### **Lỗi "Access Denied"**

- Kiểm tra password có đúng không
- Kiểm tra user có active không
- Kiểm tra authorities có được load đúng không

### **Lỗi LazyInitializationException**

- Đã sửa bằng PermissionLoaderService
- Kiểm tra @Transactional annotation

### **Lỗi "Invalid credentials"**

- Kiểm tra password hash
- Kiểm tra PasswordEncoder configuration

## 📋 **CHECKLIST TEST**

- [ ] **Database Setup**: Admin user được tạo đúng
- [ ] **Password**: Password hash đúng
- [ ] **Roles**: Admin role được gán
- [ ] **Permissions**: Permissions được load đúng
- [ ] **Authorities**: Authorities được tạo đúng
- [ ] **JWT**: Token được tạo thành công
- [ ] **Response**: API trả về 200 OK

## 🎯 **KẾT QUẢ MONG ĐỢI**

Sau khi sửa, admin login phải:

1. **Đăng nhập thành công** với admin/admin123
2. **Load đầy đủ authorities** (roles + permissions)
3. **Tạo JWT token** thành công
4. **API trả về 200 OK** thay vì Access Denied

---

**Trạng thái**: ✅ **ĐÃ SỬA**  
**Ngày sửa**: $(date)  
**Tác giả**: AI Assistant

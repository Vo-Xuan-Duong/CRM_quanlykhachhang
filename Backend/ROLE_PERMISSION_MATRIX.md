# 🎭 ROLE-PERMISSION MATRIX - CRM MOBILE STORE

## 📋 **DANH SÁCH ROLES VÀ PERMISSIONS**

### **1. ADMIN (Quản trị viên hệ thống)**

**Mô tả**: Có toàn quyền quản lý hệ thống, người dùng, và tất cả chức năng

**Permissions (120+ permissions):**

- **Authentication**: `AUTH_LOGIN`, `AUTH_LOGOUT`, `AUTH_REFRESH`, `AUTH_CHANGE_PASSWORD`, `AUTH_RESET_PASSWORD`
- **User Management**: `USER_VIEW`, `USER_CREATE`, `USER_UPDATE`, `USER_DELETE`, `USER_ACTIVATE`, `USER_DEACTIVATE`, `USER_VIEW_PROFILE`, `USER_UPDATE_PROFILE`
- **Role Management**: `ROLE_VIEW`, `ROLE_CREATE`, `ROLE_UPDATE`, `ROLE_DELETE`, `ROLE_ASSIGN_PERMISSION`, `ROLE_REMOVE_PERMISSION`
- **Permission Management**: `PERMISSION_VIEW`, `PERMISSION_CREATE`, `PERMISSION_UPDATE`, `PERMISSION_DELETE`
- **Product Management**: Tất cả permissions của PRODUCT, PRODUCT_MODEL, VARIANT
- **Brand Management**: `BRAND_VIEW`, `BRAND_CREATE`, `BRAND_UPDATE`, `BRAND_DELETE`
- **Spec Management**: `SPEC_VIEW`, `SPEC_CREATE`, `SPEC_UPDATE`, `SPEC_DELETE`
- **Stock Management**: `STOCK_VIEW`, `STOCK_CREATE`, `STOCK_UPDATE`, `STOCK_DELETE`, `STOCK_IMPORT`, `STOCK_EXPORT`, `STOCK_ADJUST`
- **Serial Management**: `SERIAL_VIEW`, `SERIAL_CREATE`, `SERIAL_UPDATE`, `SERIAL_DELETE`, `SERIAL_SCAN`
- **Customer Management**: `CUSTOMER_VIEW`, `CUSTOMER_CREATE`, `CUSTOMER_UPDATE`, `CUSTOMER_DELETE`, `CUSTOMER_VIEW_DETAIL`
- **Sales Management**: `SALES_VIEW`, `SALES_CREATE`, `SALES_UPDATE`, `SALES_DELETE`, `SALES_CONFIRM`, `SALES_CANCEL`, `SALES_VIEW_DETAIL`
- **Payment Management**: `PAYMENT_VIEW`, `PAYMENT_CREATE`, `PAYMENT_UPDATE`, `PAYMENT_DELETE`, `PAYMENT_PROCESS`, `PAYMENT_REFUND`
- **Warranty Management**: `WARRANTY_VIEW`, `WARRANTY_CREATE`, `WARRANTY_UPDATE`, `WARRANTY_DELETE`, `WARRANTY_ACTIVATE`, `WARRANTY_DEACTIVATE`
- **Repair Management**: `REPAIR_VIEW`, `REPAIR_CREATE`, `REPAIR_UPDATE`, `REPAIR_DELETE`, `REPAIR_ASSIGN`, `REPAIR_COMPLETE`
- **Campaign Management**: `CAMPAIGN_VIEW`, `CAMPAIGN_CREATE`, `CAMPAIGN_UPDATE`, `CAMPAIGN_DELETE`, `CAMPAIGN_ACTIVATE`, `CAMPAIGN_DEACTIVATE`
- **Loyalty Management**: `LOYALTY_VIEW`, `LOYALTY_CREATE`, `LOYALTY_UPDATE`, `LOYALTY_DELETE`, `LOYALTY_POINTS_VIEW`, `LOYALTY_POINTS_ADJUST`
- **Interaction Management**: `INTERACTION_VIEW`, `INTERACTION_CREATE`, `INTERACTION_UPDATE`, `INTERACTION_DELETE`
- **Email Management**: `EMAIL_VIEW`, `EMAIL_SEND`, `EMAIL_TEMPLATE_VIEW`, `EMAIL_TEMPLATE_CREATE`, `EMAIL_TEMPLATE_UPDATE`, `EMAIL_TEMPLATE_DELETE`
- **Tag Management**: `TAG_VIEW`, `TAG_CREATE`, `TAG_UPDATE`, `TAG_DELETE`
- **Reports**: `REPORT_VIEW`, `REPORT_SALES`, `REPORT_REVENUE`, `REPORT_CUSTOMER`, `REPORT_PRODUCT`, `REPORT_STOCK`, `REPORT_DASHBOARD`
- **System Administration**: `SYSTEM_VIEW`, `SYSTEM_CONFIG`, `SYSTEM_BACKUP`, `SYSTEM_RESTORE`, `SYSTEM_LOG`

---

### **2. MANAGER (Quản lý)**

**Mô tả**: Quản lý nghiệp vụ, xem báo cáo, không có quyền quản lý người dùng và hệ thống

**Permissions (80+ permissions):**

- **Authentication**: `AUTH_LOGIN`, `AUTH_LOGOUT`, `AUTH_REFRESH`, `AUTH_CHANGE_PASSWORD`
- **User Management**: `USER_VIEW_PROFILE`, `USER_UPDATE_PROFILE`
- **Product Management**: `PRODUCT_VIEW`, `PRODUCT_CREATE`, `PRODUCT_UPDATE`, `PRODUCT_DELETE`
- **Product Model Management**: `PRODUCT_MODEL_VIEW`, `PRODUCT_MODEL_CREATE`, `PRODUCT_MODEL_UPDATE`, `PRODUCT_MODEL_DELETE`
- **Variant Management**: `VARIANT_VIEW`, `VARIANT_CREATE`, `VARIANT_UPDATE`, `VARIANT_DELETE`, `VARIANT_ACTIVATE`, `VARIANT_DEACTIVATE`
- **Brand Management**: `BRAND_VIEW`, `BRAND_CREATE`, `BRAND_UPDATE`, `BRAND_DELETE`
- **Spec Management**: `SPEC_VIEW`, `SPEC_CREATE`, `SPEC_UPDATE`, `SPEC_DELETE`
- **Stock Management**: `STOCK_VIEW`, `STOCK_CREATE`, `STOCK_UPDATE`, `STOCK_IMPORT`, `STOCK_EXPORT`, `STOCK_ADJUST`
- **Serial Management**: `SERIAL_VIEW`, `SERIAL_CREATE`, `SERIAL_UPDATE`, `SERIAL_DELETE`, `SERIAL_SCAN`
- **Customer Management**: `CUSTOMER_VIEW`, `CUSTOMER_CREATE`, `CUSTOMER_UPDATE`, `CUSTOMER_VIEW_DETAIL`
- **Sales Management**: `SALES_VIEW`, `SALES_CREATE`, `SALES_UPDATE`, `SALES_CONFIRM`, `SALES_CANCEL`, `SALES_VIEW_DETAIL`
- **Payment Management**: `PAYMENT_VIEW`, `PAYMENT_CREATE`, `PAYMENT_UPDATE`, `PAYMENT_PROCESS`, `PAYMENT_REFUND`
- **Warranty Management**: `WARRANTY_VIEW`, `WARRANTY_CREATE`, `WARRANTY_UPDATE`, `WARRANTY_ACTIVATE`, `WARRANTY_DEACTIVATE`
- **Repair Management**: `REPAIR_VIEW`, `REPAIR_CREATE`, `REPAIR_UPDATE`, `REPAIR_ASSIGN`, `REPAIR_COMPLETE`
- **Campaign Management**: `CAMPAIGN_VIEW`, `CAMPAIGN_CREATE`, `CAMPAIGN_UPDATE`, `CAMPAIGN_ACTIVATE`, `CAMPAIGN_DEACTIVATE`
- **Loyalty Management**: `LOYALTY_VIEW`, `LOYALTY_CREATE`, `LOYALTY_UPDATE`, `LOYALTY_POINTS_VIEW`, `LOYALTY_POINTS_ADJUST`
- **Interaction Management**: `INTERACTION_VIEW`, `INTERACTION_CREATE`, `INTERACTION_UPDATE`
- **Email Management**: `EMAIL_VIEW`, `EMAIL_SEND`, `EMAIL_TEMPLATE_VIEW`, `EMAIL_TEMPLATE_CREATE`, `EMAIL_TEMPLATE_UPDATE`
- **Tag Management**: `TAG_VIEW`, `TAG_CREATE`, `TAG_UPDATE`
- **Reports**: `REPORT_VIEW`, `REPORT_SALES`, `REPORT_REVENUE`, `REPORT_CUSTOMER`, `REPORT_PRODUCT`, `REPORT_STOCK`, `REPORT_DASHBOARD`

---

### **3. SALES (Nhân viên bán hàng)**

**Mô tả**: Tạo đơn hàng, quản lý khách hàng, xem sản phẩm và tồn kho

**Permissions (40+ permissions):**

- **Authentication**: `AUTH_LOGIN`, `AUTH_LOGOUT`, `AUTH_REFRESH`, `AUTH_CHANGE_PASSWORD`
- **User Management**: `USER_VIEW_PROFILE`, `USER_UPDATE_PROFILE`
- **Product Management**: `PRODUCT_VIEW`
- **Product Model Management**: `PRODUCT_MODEL_VIEW`
- **Variant Management**: `VARIANT_VIEW`
- **Brand Management**: `BRAND_VIEW`
- **Spec Management**: `SPEC_VIEW`
- **Stock Management**: `STOCK_VIEW`
- **Serial Management**: `SERIAL_VIEW`, `SERIAL_SCAN`
- **Customer Management**: `CUSTOMER_VIEW`, `CUSTOMER_CREATE`, `CUSTOMER_UPDATE`, `CUSTOMER_VIEW_DETAIL`
- **Sales Management**: `SALES_VIEW`, `SALES_CREATE`, `SALES_UPDATE`, `SALES_CONFIRM`, `SALES_CANCEL`, `SALES_VIEW_DETAIL`
- **Payment Management**: `PAYMENT_VIEW`, `PAYMENT_CREATE`, `PAYMENT_PROCESS`
- **Warranty Management**: `WARRANTY_VIEW`, `WARRANTY_CREATE`
- **Repair Management**: `REPAIR_VIEW`, `REPAIR_CREATE`, `REPAIR_UPDATE`
- **Campaign Management**: `CAMPAIGN_VIEW`
- **Loyalty Management**: `LOYALTY_VIEW`, `LOYALTY_POINTS_VIEW`
- **Interaction Management**: `INTERACTION_VIEW`, `INTERACTION_CREATE`, `INTERACTION_UPDATE`
- **Email Management**: `EMAIL_VIEW`, `EMAIL_SEND`
- **Tag Management**: `TAG_VIEW`
- **Reports**: `REPORT_VIEW`, `REPORT_SALES`, `REPORT_DASHBOARD`

---

### **4. STAFF (Nhân viên)**

**Mô tả**: Quyền cơ bản, quản lý sửa chữa, xem thông tin

**Permissions (25+ permissions):**

- **Authentication**: `AUTH_LOGIN`, `AUTH_LOGOUT`, `AUTH_REFRESH`, `AUTH_CHANGE_PASSWORD`
- **User Management**: `USER_VIEW_PROFILE`, `USER_UPDATE_PROFILE`
- **Product Management**: `PRODUCT_VIEW`
- **Product Model Management**: `PRODUCT_MODEL_VIEW`
- **Variant Management**: `VARIANT_VIEW`
- **Brand Management**: `BRAND_VIEW`
- **Spec Management**: `SPEC_VIEW`
- **Stock Management**: `STOCK_VIEW`
- **Serial Management**: `SERIAL_VIEW`, `SERIAL_SCAN`
- **Customer Management**: `CUSTOMER_VIEW`, `CUSTOMER_VIEW_DETAIL`
- **Sales Management**: `SALES_VIEW`, `SALES_VIEW_DETAIL`
- **Payment Management**: `PAYMENT_VIEW`
- **Warranty Management**: `WARRANTY_VIEW`
- **Repair Management**: `REPAIR_VIEW`, `REPAIR_CREATE`, `REPAIR_UPDATE`, `REPAIR_COMPLETE`
- **Interaction Management**: `INTERACTION_VIEW`, `INTERACTION_CREATE`
- **Email Management**: `EMAIL_VIEW`
- **Tag Management**: `TAG_VIEW`
- **Reports**: `REPORT_VIEW`

---

### **5. PRODUCT_MANAGER (Quản lý sản phẩm)**

**Mô tả**: Quản lý sản phẩm, thương hiệu, thông số, tồn kho

**Permissions (60+ permissions):**

- **Authentication**: `AUTH_LOGIN`, `AUTH_LOGOUT`, `AUTH_REFRESH`, `AUTH_CHANGE_PASSWORD`
- **User Management**: `USER_VIEW_PROFILE`, `USER_UPDATE_PROFILE`
- **Product Management**: `PRODUCT_VIEW`, `PRODUCT_CREATE`, `PRODUCT_UPDATE`, `PRODUCT_DELETE`
- **Product Model Management**: `PRODUCT_MODEL_VIEW`, `PRODUCT_MODEL_CREATE`, `PRODUCT_MODEL_UPDATE`, `PRODUCT_MODEL_DELETE`
- **Variant Management**: `VARIANT_VIEW`, `VARIANT_CREATE`, `VARIANT_UPDATE`, `VARIANT_DELETE`, `VARIANT_ACTIVATE`, `VARIANT_DEACTIVATE`
- **Brand Management**: `BRAND_VIEW`, `BRAND_CREATE`, `BRAND_UPDATE`, `BRAND_DELETE`
- **Spec Management**: `SPEC_VIEW`, `SPEC_CREATE`, `SPEC_UPDATE`, `SPEC_DELETE`
- **Stock Management**: `STOCK_VIEW`, `STOCK_CREATE`, `STOCK_UPDATE`, `STOCK_IMPORT`, `STOCK_EXPORT`, `STOCK_ADJUST`
- **Serial Management**: `SERIAL_VIEW`, `SERIAL_CREATE`, `SERIAL_UPDATE`, `SERIAL_DELETE`, `SERIAL_SCAN`
- **Customer Management**: `CUSTOMER_VIEW`, `CUSTOMER_VIEW_DETAIL`
- **Sales Management**: `SALES_VIEW`, `SALES_VIEW_DETAIL`
- **Warranty Management**: `WARRANTY_VIEW`, `WARRANTY_CREATE`, `WARRANTY_UPDATE`, `WARRANTY_ACTIVATE`, `WARRANTY_DEACTIVATE`
- **Tag Management**: `TAG_VIEW`, `TAG_CREATE`, `TAG_UPDATE`
- **Reports**: `REPORT_VIEW`, `REPORT_PRODUCT`, `REPORT_STOCK`, `REPORT_DASHBOARD`

---

### **6. CASHIER (Thu ngân)**

**Mô tả**: Xử lý thanh toán, tạo đơn hàng, quản lý khách hàng cơ bản

**Permissions (30+ permissions):**

- **Authentication**: `AUTH_LOGIN`, `AUTH_LOGOUT`, `AUTH_REFRESH`, `AUTH_CHANGE_PASSWORD`
- **User Management**: `USER_VIEW_PROFILE`, `USER_UPDATE_PROFILE`
- **Product Management**: `PRODUCT_VIEW`
- **Product Model Management**: `PRODUCT_MODEL_VIEW`
- **Variant Management**: `VARIANT_VIEW`
- **Brand Management**: `BRAND_VIEW`
- **Spec Management**: `SPEC_VIEW`
- **Stock Management**: `STOCK_VIEW`
- **Serial Management**: `SERIAL_VIEW`, `SERIAL_SCAN`
- **Customer Management**: `CUSTOMER_VIEW`, `CUSTOMER_CREATE`, `CUSTOMER_UPDATE`, `CUSTOMER_VIEW_DETAIL`
- **Sales Management**: `SALES_VIEW`, `SALES_CREATE`, `SALES_UPDATE`, `SALES_CONFIRM`, `SALES_VIEW_DETAIL`
- **Payment Management**: `PAYMENT_VIEW`, `PAYMENT_CREATE`, `PAYMENT_PROCESS`, `PAYMENT_REFUND`
- **Warranty Management**: `WARRANTY_VIEW`, `WARRANTY_CREATE`
- **Interaction Management**: `INTERACTION_VIEW`, `INTERACTION_CREATE`
- **Email Management**: `EMAIL_VIEW`, `EMAIL_SEND`
- **Tag Management**: `TAG_VIEW`
- **Reports**: `REPORT_VIEW`, `REPORT_SALES`

---

### **7. TECHNICIAN (Kỹ thuật viên)**

**Mô tả**: Quản lý sửa chữa, bảo hành, serial units

**Permissions (35+ permissions):**

- **Authentication**: `AUTH_LOGIN`, `AUTH_LOGOUT`, `AUTH_REFRESH`, `AUTH_CHANGE_PASSWORD`
- **User Management**: `USER_VIEW_PROFILE`, `USER_UPDATE_PROFILE`
- **Product Management**: `PRODUCT_VIEW`
- **Product Model Management**: `PRODUCT_MODEL_VIEW`
- **Variant Management**: `VARIANT_VIEW`
- **Brand Management**: `BRAND_VIEW`
- **Spec Management**: `SPEC_VIEW`
- **Stock Management**: `STOCK_VIEW`
- **Serial Management**: `SERIAL_VIEW`, `SERIAL_CREATE`, `SERIAL_UPDATE`, `SERIAL_DELETE`, `SERIAL_SCAN`
- **Customer Management**: `CUSTOMER_VIEW`, `CUSTOMER_VIEW_DETAIL`
- **Warranty Management**: `WARRANTY_VIEW`, `WARRANTY_CREATE`, `WARRANTY_UPDATE`, `WARRANTY_ACTIVATE`, `WARRANTY_DEACTIVATE`
- **Repair Management**: `REPAIR_VIEW`, `REPAIR_CREATE`, `REPAIR_UPDATE`, `REPAIR_DELETE`, `REPAIR_ASSIGN`, `REPAIR_COMPLETE`
- **Interaction Management**: `INTERACTION_VIEW`, `INTERACTION_CREATE`, `INTERACTION_UPDATE`
- **Email Management**: `EMAIL_VIEW`, `EMAIL_SEND`
- **Tag Management**: `TAG_VIEW`
- **Reports**: `REPORT_VIEW`

---

### **8. CUSTOMER_SERVICE (Chăm sóc khách hàng)**

**Mô tả**: Quản lý khách hàng, tương tác, loyalty, campaigns

**Permissions (45+ permissions):**

- **Authentication**: `AUTH_LOGIN`, `AUTH_LOGOUT`, `AUTH_REFRESH`, `AUTH_CHANGE_PASSWORD`
- **User Management**: `USER_VIEW_PROFILE`, `USER_UPDATE_PROFILE`
- **Customer Management**: `CUSTOMER_VIEW`, `CUSTOMER_CREATE`, `CUSTOMER_UPDATE`, `CUSTOMER_VIEW_DETAIL`
- **Sales Management**: `SALES_VIEW`, `SALES_VIEW_DETAIL`
- **Payment Management**: `PAYMENT_VIEW`
- **Warranty Management**: `WARRANTY_VIEW`, `WARRANTY_CREATE`
- **Campaign Management**: `CAMPAIGN_VIEW`, `CAMPAIGN_CREATE`, `CAMPAIGN_UPDATE`, `CAMPAIGN_ACTIVATE`, `CAMPAIGN_DEACTIVATE`
- **Loyalty Management**: `LOYALTY_VIEW`, `LOYALTY_CREATE`, `LOYALTY_UPDATE`, `LOYALTY_POINTS_VIEW`, `LOYALTY_POINTS_ADJUST`
- **Interaction Management**: `INTERACTION_VIEW`, `INTERACTION_CREATE`, `INTERACTION_UPDATE`, `INTERACTION_DELETE`
- **Email Management**: `EMAIL_VIEW`, `EMAIL_SEND`, `EMAIL_TEMPLATE_VIEW`, `EMAIL_TEMPLATE_CREATE`, `EMAIL_TEMPLATE_UPDATE`
- **Tag Management**: `TAG_VIEW`, `TAG_CREATE`, `TAG_UPDATE`
- **Reports**: `REPORT_VIEW`, `REPORT_CUSTOMER`

---

## 📊 **TỔNG KẾT ROLES**

| Role                 | Mô tả                  | Số Permissions | Quyền chính           |
| -------------------- | ---------------------- | -------------- | --------------------- |
| **ADMIN**            | Quản trị viên hệ thống | 120+           | Toàn quyền            |
| **MANAGER**          | Quản lý nghiệp vụ      | 80+            | Quản lý, báo cáo      |
| **SALES**            | Nhân viên bán hàng     | 40+            | Bán hàng, khách hàng  |
| **STAFF**            | Nhân viên cơ bản       | 25+            | Xem, sửa chữa         |
| **PRODUCT_MANAGER**  | Quản lý sản phẩm       | 60+            | Sản phẩm, tồn kho     |
| **CASHIER**          | Thu ngân               | 30+            | Thanh toán, đơn hàng  |
| **TECHNICIAN**       | Kỹ thuật viên          | 35+            | Sửa chữa, bảo hành    |
| **CUSTOMER_SERVICE** | Chăm sóc khách hàng    | 45+            | Khách hàng, tương tác |

## 🎯 **KHUYẾN NGHỊ SỬ DỤNG**

### **Phân quyền theo chức vụ:**

- **Giám đốc/CTO**: ADMIN
- **Trưởng phòng**: MANAGER
- **Nhân viên bán hàng**: SALES
- **Nhân viên kho**: PRODUCT_MANAGER
- **Thu ngân**: CASHIER
- **Kỹ thuật viên**: TECHNICIAN
- **Chăm sóc khách hàng**: CUSTOMER_SERVICE
- **Nhân viên mới**: STAFF

### **Lưu ý:**

- Mỗi user có thể có nhiều roles
- Permissions được cộng dồn từ tất cả roles
- Có thể tạo custom roles với permissions cụ thể
- Luôn test permissions trước khi deploy

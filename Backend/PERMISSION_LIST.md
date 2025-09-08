# 📋 DANH SÁCH PERMISSIONS - CRM MOBILE STORE

## 🔐 **PERMISSION MATRIX**

### **1. AUTHENTICATION & AUTHORIZATION**

| Permission Code        | Permission Name | Module | Description        |
| ---------------------- | --------------- | ------ | ------------------ |
| `AUTH_LOGIN`           | User Login      | auth   | Đăng nhập hệ thống |
| `AUTH_LOGOUT`          | User Logout     | auth   | Đăng xuất hệ thống |
| `AUTH_REFRESH`         | Refresh Token   | auth   | Làm mới token      |
| `AUTH_CHANGE_PASSWORD` | Change Password | auth   | Đổi mật khẩu       |
| `AUTH_RESET_PASSWORD`  | Reset Password  | auth   | Reset mật khẩu     |

### **2. USER MANAGEMENT**

| Permission Code       | Permission Name | Module | Description                   |
| --------------------- | --------------- | ------ | ----------------------------- |
| `USER_VIEW`           | View Users      | user   | Xem danh sách người dùng      |
| `USER_CREATE`         | Create User     | user   | Tạo người dùng mới            |
| `USER_UPDATE`         | Update User     | user   | Cập nhật thông tin người dùng |
| `USER_DELETE`         | Delete User     | user   | Xóa người dùng                |
| `USER_ACTIVATE`       | Activate User   | user   | Kích hoạt người dùng          |
| `USER_DEACTIVATE`     | Deactivate User | user   | Vô hiệu hóa người dùng        |
| `USER_VIEW_PROFILE`   | View Profile    | user   | Xem thông tin cá nhân         |
| `USER_UPDATE_PROFILE` | Update Profile  | user   | Cập nhật thông tin cá nhân    |

### **3. ROLE MANAGEMENT**

| Permission Code          | Permission Name   | Module | Description           |
| ------------------------ | ----------------- | ------ | --------------------- |
| `ROLE_VIEW`              | View Roles        | role   | Xem danh sách vai trò |
| `ROLE_CREATE`            | Create Role       | role   | Tạo vai trò mới       |
| `ROLE_UPDATE`            | Update Role       | role   | Cập nhật vai trò      |
| `ROLE_DELETE`            | Delete Role       | role   | Xóa vai trò           |
| `ROLE_ASSIGN_PERMISSION` | Assign Permission | role   | Gán quyền cho vai trò |
| `ROLE_REMOVE_PERMISSION` | Remove Permission | role   | Gỡ quyền khỏi vai trò |

### **4. PERMISSION MANAGEMENT**

| Permission Code     | Permission Name   | Module     | Description         |
| ------------------- | ----------------- | ---------- | ------------------- |
| `PERMISSION_VIEW`   | View Permissions  | permission | Xem danh sách quyền |
| `PERMISSION_CREATE` | Create Permission | permission | Tạo quyền mới       |
| `PERMISSION_UPDATE` | Update Permission | permission | Cập nhật quyền      |
| `PERMISSION_DELETE` | Delete Permission | permission | Xóa quyền           |

### **5. PRODUCT MANAGEMENT**

| Permission Code        | Permission Name      | Module  | Description           |
| ---------------------- | -------------------- | ------- | --------------------- |
| `PRODUCT_VIEW`         | View Products        | product | Xem sản phẩm          |
| `PRODUCT_CREATE`       | Create Product       | product | Tạo sản phẩm mới      |
| `PRODUCT_UPDATE`       | Update Product       | product | Cập nhật sản phẩm     |
| `PRODUCT_DELETE`       | Delete Product       | product | Xóa sản phẩm          |
| `PRODUCT_MODEL_VIEW`   | View Product Models  | product | Xem mẫu sản phẩm      |
| `PRODUCT_MODEL_CREATE` | Create Product Model | product | Tạo mẫu sản phẩm      |
| `PRODUCT_MODEL_UPDATE` | Update Product Model | product | Cập nhật mẫu sản phẩm |
| `PRODUCT_MODEL_DELETE` | Delete Product Model | product | Xóa mẫu sản phẩm      |
| `VARIANT_VIEW`         | View Variants        | product | Xem biến thể sản phẩm |
| `VARIANT_CREATE`       | Create Variant       | product | Tạo biến thể sản phẩm |
| `VARIANT_UPDATE`       | Update Variant       | product | Cập nhật biến thể     |
| `VARIANT_DELETE`       | Delete Variant       | product | Xóa biến thể          |
| `VARIANT_ACTIVATE`     | Activate Variant     | product | Kích hoạt biến thể    |
| `VARIANT_DEACTIVATE`   | Deactivate Variant   | product | Vô hiệu hóa biến thể  |

### **6. BRAND MANAGEMENT**

| Permission Code | Permission Name | Module | Description          |
| --------------- | --------------- | ------ | -------------------- |
| `BRAND_VIEW`    | View Brands     | brand  | Xem thương hiệu      |
| `BRAND_CREATE`  | Create Brand    | brand  | Tạo thương hiệu mới  |
| `BRAND_UPDATE`  | Update Brand    | brand  | Cập nhật thương hiệu |
| `BRAND_DELETE`  | Delete Brand    | brand  | Xóa thương hiệu      |

### **7. SPECIFICATION MANAGEMENT**

| Permission Code | Permission Name      | Module | Description                |
| --------------- | -------------------- | ------ | -------------------------- |
| `SPEC_VIEW`     | View Specifications  | spec   | Xem thông số kỹ thuật      |
| `SPEC_CREATE`   | Create Specification | spec   | Tạo thông số kỹ thuật      |
| `SPEC_UPDATE`   | Update Specification | spec   | Cập nhật thông số kỹ thuật |
| `SPEC_DELETE`   | Delete Specification | spec   | Xóa thông số kỹ thuật      |

### **8. STOCK MANAGEMENT**

| Permission Code | Permission Name | Module | Description         |
| --------------- | --------------- | ------ | ------------------- |
| `STOCK_VIEW`    | View Stock      | stock  | Xem tồn kho         |
| `STOCK_CREATE`  | Create Stock    | stock  | Tạo bản ghi tồn kho |
| `STOCK_UPDATE`  | Update Stock    | stock  | Cập nhật tồn kho    |
| `STOCK_DELETE`  | Delete Stock    | stock  | Xóa bản ghi tồn kho |
| `STOCK_IMPORT`  | Import Stock    | stock  | Nhập kho            |
| `STOCK_EXPORT`  | Export Stock    | stock  | Xuất kho            |
| `STOCK_ADJUST`  | Adjust Stock    | stock  | Điều chỉnh tồn kho  |

### **9. SERIAL UNIT MANAGEMENT**

| Permission Code | Permission Name    | Module | Description            |
| --------------- | ------------------ | ------ | ---------------------- |
| `SERIAL_VIEW`   | View Serial Units  | serial | Xem đơn vị serial      |
| `SERIAL_CREATE` | Create Serial Unit | serial | Tạo đơn vị serial      |
| `SERIAL_UPDATE` | Update Serial Unit | serial | Cập nhật đơn vị serial |
| `SERIAL_DELETE` | Delete Serial Unit | serial | Xóa đơn vị serial      |
| `SERIAL_SCAN`   | Scan Serial        | serial | Quét mã serial/IMEI    |

### **10. CUSTOMER MANAGEMENT**

| Permission Code        | Permission Name      | Module   | Description             |
| ---------------------- | -------------------- | -------- | ----------------------- |
| `CUSTOMER_VIEW`        | View Customers       | customer | Xem khách hàng          |
| `CUSTOMER_CREATE`      | Create Customer      | customer | Tạo khách hàng mới      |
| `CUSTOMER_UPDATE`      | Update Customer      | customer | Cập nhật khách hàng     |
| `CUSTOMER_DELETE`      | Delete Customer      | customer | Xóa khách hàng          |
| `CUSTOMER_VIEW_DETAIL` | View Customer Detail | customer | Xem chi tiết khách hàng |

### **11. SALES ORDER MANAGEMENT**

| Permission Code     | Permission Name    | Module | Description           |
| ------------------- | ------------------ | ------ | --------------------- |
| `SALES_VIEW`        | View Sales Orders  | sales  | Xem đơn hàng          |
| `SALES_CREATE`      | Create Sales Order | sales  | Tạo đơn hàng mới      |
| `SALES_UPDATE`      | Update Sales Order | sales  | Cập nhật đơn hàng     |
| `SALES_DELETE`      | Delete Sales Order | sales  | Xóa đơn hàng          |
| `SALES_CONFIRM`     | Confirm Order      | sales  | Xác nhận đơn hàng     |
| `SALES_CANCEL`      | Cancel Order       | sales  | Hủy đơn hàng          |
| `SALES_VIEW_DETAIL` | View Order Detail  | sales  | Xem chi tiết đơn hàng |

### **12. PAYMENT MANAGEMENT**

| Permission Code   | Permission Name | Module  | Description         |
| ----------------- | --------------- | ------- | ------------------- |
| `PAYMENT_VIEW`    | View Payments   | payment | Xem thanh toán      |
| `PAYMENT_CREATE`  | Create Payment  | payment | Tạo thanh toán      |
| `PAYMENT_UPDATE`  | Update Payment  | payment | Cập nhật thanh toán |
| `PAYMENT_DELETE`  | Delete Payment  | payment | Xóa thanh toán      |
| `PAYMENT_PROCESS` | Process Payment | payment | Xử lý thanh toán    |
| `PAYMENT_REFUND`  | Refund Payment  | payment | Hoàn tiền           |

### **13. WARRANTY MANAGEMENT**

| Permission Code       | Permission Name     | Module   | Description          |
| --------------------- | ------------------- | -------- | -------------------- |
| `WARRANTY_VIEW`       | View Warranties     | warranty | Xem bảo hành         |
| `WARRANTY_CREATE`     | Create Warranty     | warranty | Tạo bảo hành         |
| `WARRANTY_UPDATE`     | Update Warranty     | warranty | Cập nhật bảo hành    |
| `WARRANTY_DELETE`     | Delete Warranty     | warranty | Xóa bảo hành         |
| `WARRANTY_ACTIVATE`   | Activate Warranty   | warranty | Kích hoạt bảo hành   |
| `WARRANTY_DEACTIVATE` | Deactivate Warranty | warranty | Vô hiệu hóa bảo hành |

### **14. REPAIR TICKET MANAGEMENT**

| Permission Code   | Permission Name      | Module | Description             |
| ----------------- | -------------------- | ------ | ----------------------- |
| `REPAIR_VIEW`     | View Repair Tickets  | repair | Xem phiếu sửa chữa      |
| `REPAIR_CREATE`   | Create Repair Ticket | repair | Tạo phiếu sửa chữa      |
| `REPAIR_UPDATE`   | Update Repair Ticket | repair | Cập nhật phiếu sửa chữa |
| `REPAIR_DELETE`   | Delete Repair Ticket | repair | Xóa phiếu sửa chữa      |
| `REPAIR_ASSIGN`   | Assign Repair        | repair | Phân công sửa chữa      |
| `REPAIR_COMPLETE` | Complete Repair      | repair | Hoàn thành sửa chữa     |

### **15. CAMPAIGN MANAGEMENT**

| Permission Code       | Permission Name     | Module   | Description            |
| --------------------- | ------------------- | -------- | ---------------------- |
| `CAMPAIGN_VIEW`       | View Campaigns      | campaign | Xem chiến dịch         |
| `CAMPAIGN_CREATE`     | Create Campaign     | campaign | Tạo chiến dịch         |
| `CAMPAIGN_UPDATE`     | Update Campaign     | campaign | Cập nhật chiến dịch    |
| `CAMPAIGN_DELETE`     | Delete Campaign     | campaign | Xóa chiến dịch         |
| `CAMPAIGN_ACTIVATE`   | Activate Campaign   | campaign | Kích hoạt chiến dịch   |
| `CAMPAIGN_DEACTIVATE` | Deactivate Campaign | campaign | Vô hiệu hóa chiến dịch |

### **16. LOYALTY MANAGEMENT**

| Permission Code         | Permission Name | Module  | Description                                 |
| ----------------------- | --------------- | ------- | ------------------------------------------- |
| `LOYALTY_VIEW`          | View Loyalty    | loyalty | Xem chương trình khách hàng thân thiết      |
| `LOYALTY_CREATE`        | Create Loyalty  | loyalty | Tạo chương trình khách hàng thân thiết      |
| `LOYALTY_UPDATE`        | Update Loyalty  | loyalty | Cập nhật chương trình khách hàng thân thiết |
| `LOYALTY_DELETE`        | Delete Loyalty  | loyalty | Xóa chương trình khách hàng thân thiết      |
| `LOYALTY_POINTS_VIEW`   | View Points     | loyalty | Xem điểm tích lũy                           |
| `LOYALTY_POINTS_ADJUST` | Adjust Points   | loyalty | Điều chỉnh điểm tích lũy                    |

### **17. INTERACTION MANAGEMENT**

| Permission Code      | Permission Name    | Module      | Description        |
| -------------------- | ------------------ | ----------- | ------------------ |
| `INTERACTION_VIEW`   | View Interactions  | interaction | Xem tương tác      |
| `INTERACTION_CREATE` | Create Interaction | interaction | Tạo tương tác      |
| `INTERACTION_UPDATE` | Update Interaction | interaction | Cập nhật tương tác |
| `INTERACTION_DELETE` | Delete Interaction | interaction | Xóa tương tác      |

### **18. EMAIL MANAGEMENT**

| Permission Code         | Permission Name | Module | Description        |
| ----------------------- | --------------- | ------ | ------------------ |
| `EMAIL_VIEW`            | View Emails     | email  | Xem email          |
| `EMAIL_SEND`            | Send Email      | email  | Gửi email          |
| `EMAIL_TEMPLATE_VIEW`   | View Templates  | email  | Xem mẫu email      |
| `EMAIL_TEMPLATE_CREATE` | Create Template | email  | Tạo mẫu email      |
| `EMAIL_TEMPLATE_UPDATE` | Update Template | email  | Cập nhật mẫu email |
| `EMAIL_TEMPLATE_DELETE` | Delete Template | email  | Xóa mẫu email      |

### **19. TAG MANAGEMENT**

| Permission Code | Permission Name | Module | Description  |
| --------------- | --------------- | ------ | ------------ |
| `TAG_VIEW`      | View Tags       | tag    | Xem thẻ      |
| `TAG_CREATE`    | Create Tag      | tag    | Tạo thẻ      |
| `TAG_UPDATE`    | Update Tag      | tag    | Cập nhật thẻ |
| `TAG_DELETE`    | Delete Tag      | tag    | Xóa thẻ      |

### **20. STATISTICS & REPORTS**

| Permission Code    | Permission Name | Module | Description        |
| ------------------ | --------------- | ------ | ------------------ |
| `REPORT_VIEW`      | View Reports    | report | Xem báo cáo        |
| `REPORT_SALES`     | Sales Report    | report | Báo cáo bán hàng   |
| `REPORT_REVENUE`   | Revenue Report  | report | Báo cáo doanh thu  |
| `REPORT_CUSTOMER`  | Customer Report | report | Báo cáo khách hàng |
| `REPORT_PRODUCT`   | Product Report  | report | Báo cáo sản phẩm   |
| `REPORT_STOCK`     | Stock Report    | report | Báo cáo tồn kho    |
| `REPORT_DASHBOARD` | Dashboard View  | report | Xem dashboard      |

### **21. SYSTEM ADMINISTRATION**

| Permission Code  | Permission Name      | Module | Description            |
| ---------------- | -------------------- | ------ | ---------------------- |
| `SYSTEM_VIEW`    | View System          | system | Xem thông tin hệ thống |
| `SYSTEM_CONFIG`  | System Configuration | system | Cấu hình hệ thống      |
| `SYSTEM_BACKUP`  | System Backup        | system | Sao lưu hệ thống       |
| `SYSTEM_RESTORE` | System Restore       | system | Khôi phục hệ thống     |
| `SYSTEM_LOG`     | View System Logs     | system | Xem log hệ thống       |

## 🎯 **ROLE DEFINITIONS**

### **ADMIN (Quản trị viên)**

- Có tất cả quyền trong hệ thống
- Quản lý người dùng, vai trò, quyền hạn
- Cấu hình hệ thống

### **MANAGER (Quản lý)**

- Xem tất cả báo cáo và thống kê
- Quản lý sản phẩm, khách hàng, đơn hàng
- Không có quyền quản lý người dùng và hệ thống

### **SALES (Nhân viên bán hàng)**

- Tạo và quản lý đơn hàng
- Xem và cập nhật thông tin khách hàng
- Xem sản phẩm và tồn kho
- Tạo tương tác với khách hàng

### **STAFF (Nhân viên)**

- Xem thông tin cơ bản
- Quản lý sửa chữa
- Xem báo cáo cơ bản

### **PRODUCT_MANAGER (Quản lý sản phẩm)**

- Quản lý sản phẩm, thương hiệu, thông số
- Quản lý tồn kho
- Xem báo cáo sản phẩm

## 📊 **TỔNG KẾT**

- **Tổng số permissions**: 120+
- **Số modules**: 21
- **Số roles mặc định**: 5
- **Cấp độ bảo mật**: Cao (sau khi sửa SecurityConfig)

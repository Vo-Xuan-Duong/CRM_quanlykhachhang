-- =====================================================
-- SCRIPT KHỞI TẠO PERMISSIONS CHO CRM MOBILE STORE
-- =====================================================

-- Xóa dữ liệu cũ (nếu cần)
-- DELETE FROM role_permissions;
-- DELETE FROM user_roles;
-- DELETE FROM permissions;
-- DELETE FROM roles;
-- DELETE FROM users;

-- =====================================================
-- 1. TẠO PERMISSIONS
-- =====================================================

-- AUTHENTICATION & AUTHORIZATION
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('AUTH_LOGIN', 'User Login', 'auth', 'Đăng nhập hệ thống', NOW(), NOW()),
('AUTH_LOGOUT', 'User Logout', 'auth', 'Đăng xuất hệ thống', NOW(), NOW()),
('AUTH_REFRESH', 'Refresh Token', 'auth', 'Làm mới token', NOW(), NOW()),
('AUTH_CHANGE_PASSWORD', 'Change Password', 'auth', 'Đổi mật khẩu', NOW(), NOW()),
('AUTH_RESET_PASSWORD', 'Reset Password', 'auth', 'Reset mật khẩu', NOW(), NOW());

-- USER MANAGEMENT
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('USER_VIEW', 'View Users', 'user', 'Xem danh sách người dùng', NOW(), NOW()),
('USER_CREATE', 'Create User', 'user', 'Tạo người dùng mới', NOW(), NOW()),
('USER_UPDATE', 'Update User', 'user', 'Cập nhật thông tin người dùng', NOW(), NOW()),
('USER_DELETE', 'Delete User', 'user', 'Xóa người dùng', NOW(), NOW()),
('USER_ACTIVATE', 'Activate User', 'user', 'Kích hoạt người dùng', NOW(), NOW()),
('USER_DEACTIVATE', 'Deactivate User', 'user', 'Vô hiệu hóa người dùng', NOW(), NOW()),
('USER_VIEW_PROFILE', 'View Profile', 'user', 'Xem thông tin cá nhân', NOW(), NOW()),
('USER_UPDATE_PROFILE', 'Update Profile', 'user', 'Cập nhật thông tin cá nhân', NOW(), NOW());

-- ROLE MANAGEMENT
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('ROLE_VIEW', 'View Roles', 'role', 'Xem danh sách vai trò', NOW(), NOW()),
('ROLE_CREATE', 'Create Role', 'role', 'Tạo vai trò mới', NOW(), NOW()),
('ROLE_UPDATE', 'Update Role', 'role', 'Cập nhật vai trò', NOW(), NOW()),
('ROLE_DELETE', 'Delete Role', 'role', 'Xóa vai trò', NOW(), NOW()),
('ROLE_ASSIGN_PERMISSION', 'Assign Permission', 'role', 'Gán quyền cho vai trò', NOW(), NOW()),
('ROLE_REMOVE_PERMISSION', 'Remove Permission', 'role', 'Gỡ quyền khỏi vai trò', NOW(), NOW());

-- PERMISSION MANAGEMENT
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('PERMISSION_VIEW', 'View Permissions', 'permission', 'Xem danh sách quyền', NOW(), NOW()),
('PERMISSION_CREATE', 'Create Permission', 'permission', 'Tạo quyền mới', NOW(), NOW()),
('PERMISSION_UPDATE', 'Update Permission', 'permission', 'Cập nhật quyền', NOW(), NOW()),
('PERMISSION_DELETE', 'Delete Permission', 'permission', 'Xóa quyền', NOW(), NOW());

-- PRODUCT MANAGEMENT
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('PRODUCT_VIEW', 'View Products', 'product', 'Xem sản phẩm', NOW(), NOW()),
('PRODUCT_CREATE', 'Create Product', 'product', 'Tạo sản phẩm mới', NOW(), NOW()),
('PRODUCT_UPDATE', 'Update Product', 'product', 'Cập nhật sản phẩm', NOW(), NOW()),
('PRODUCT_DELETE', 'Delete Product', 'product', 'Xóa sản phẩm', NOW(), NOW()),
('PRODUCT_MODEL_VIEW', 'View Product Models', 'product', 'Xem mẫu sản phẩm', NOW(), NOW()),
('PRODUCT_MODEL_CREATE', 'Create Product Model', 'product', 'Tạo mẫu sản phẩm', NOW(), NOW()),
('PRODUCT_MODEL_UPDATE', 'Update Product Model', 'product', 'Cập nhật mẫu sản phẩm', NOW(), NOW()),
('PRODUCT_MODEL_DELETE', 'Delete Product Model', 'product', 'Xóa mẫu sản phẩm', NOW(), NOW()),
('VARIANT_VIEW', 'View Variants', 'product', 'Xem biến thể sản phẩm', NOW(), NOW()),
('VARIANT_CREATE', 'Create Variant', 'product', 'Tạo biến thể sản phẩm', NOW(), NOW()),
('VARIANT_UPDATE', 'Update Variant', 'product', 'Cập nhật biến thể', NOW(), NOW()),
('VARIANT_DELETE', 'Delete Variant', 'product', 'Xóa biến thể', NOW(), NOW()),
('VARIANT_ACTIVATE', 'Activate Variant', 'product', 'Kích hoạt biến thể', NOW(), NOW()),
('VARIANT_DEACTIVATE', 'Deactivate Variant', 'product', 'Vô hiệu hóa biến thể', NOW(), NOW());

-- BRAND MANAGEMENT
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('BRAND_VIEW', 'View Brands', 'brand', 'Xem thương hiệu', NOW(), NOW()),
('BRAND_CREATE', 'Create Brand', 'brand', 'Tạo thương hiệu mới', NOW(), NOW()),
('BRAND_UPDATE', 'Update Brand', 'brand', 'Cập nhật thương hiệu', NOW(), NOW()),
('BRAND_DELETE', 'Delete Brand', 'brand', 'Xóa thương hiệu', NOW(), NOW());

-- SPECIFICATION MANAGEMENT
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('SPEC_VIEW', 'View Specifications', 'spec', 'Xem thông số kỹ thuật', NOW(), NOW()),
('SPEC_CREATE', 'Create Specification', 'spec', 'Tạo thông số kỹ thuật', NOW(), NOW()),
('SPEC_UPDATE', 'Update Specification', 'spec', 'Cập nhật thông số kỹ thuật', NOW(), NOW()),
('SPEC_DELETE', 'Delete Specification', 'spec', 'Xóa thông số kỹ thuật', NOW(), NOW());

-- STOCK MANAGEMENT
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('STOCK_VIEW', 'View Stock', 'stock', 'Xem tồn kho', NOW(), NOW()),
('STOCK_CREATE', 'Create Stock', 'stock', 'Tạo bản ghi tồn kho', NOW(), NOW()),
('STOCK_UPDATE', 'Update Stock', 'stock', 'Cập nhật tồn kho', NOW(), NOW()),
('STOCK_DELETE', 'Delete Stock', 'stock', 'Xóa bản ghi tồn kho', NOW(), NOW()),
('STOCK_IMPORT', 'Import Stock', 'stock', 'Nhập kho', NOW(), NOW()),
('STOCK_EXPORT', 'Export Stock', 'stock', 'Xuất kho', NOW(), NOW()),
('STOCK_ADJUST', 'Adjust Stock', 'stock', 'Điều chỉnh tồn kho', NOW(), NOW());

-- SERIAL UNIT MANAGEMENT
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('SERIAL_VIEW', 'View Serial Units', 'serial', 'Xem đơn vị serial', NOW(), NOW()),
('SERIAL_CREATE', 'Create Serial Unit', 'serial', 'Tạo đơn vị serial', NOW(), NOW()),
('SERIAL_UPDATE', 'Update Serial Unit', 'serial', 'Cập nhật đơn vị serial', NOW(), NOW()),
('SERIAL_DELETE', 'Delete Serial Unit', 'serial', 'Xóa đơn vị serial', NOW(), NOW()),
('SERIAL_SCAN', 'Scan Serial', 'serial', 'Quét mã serial/IMEI', NOW(), NOW());

-- CUSTOMER MANAGEMENT
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('CUSTOMER_VIEW', 'View Customers', 'customer', 'Xem khách hàng', NOW(), NOW()),
('CUSTOMER_CREATE', 'Create Customer', 'customer', 'Tạo khách hàng mới', NOW(), NOW()),
('CUSTOMER_UPDATE', 'Update Customer', 'customer', 'Cập nhật khách hàng', NOW(), NOW()),
('CUSTOMER_DELETE', 'Delete Customer', 'customer', 'Xóa khách hàng', NOW(), NOW()),
('CUSTOMER_VIEW_DETAIL', 'View Customer Detail', 'customer', 'Xem chi tiết khách hàng', NOW(), NOW());

-- SALES ORDER MANAGEMENT
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('SALES_VIEW', 'View Sales Orders', 'sales', 'Xem đơn hàng', NOW(), NOW()),
('SALES_CREATE', 'Create Sales Order', 'sales', 'Tạo đơn hàng mới', NOW(), NOW()),
('SALES_UPDATE', 'Update Sales Order', 'sales', 'Cập nhật đơn hàng', NOW(), NOW()),
('SALES_DELETE', 'Delete Sales Order', 'sales', 'Xóa đơn hàng', NOW(), NOW()),
('SALES_CONFIRM', 'Confirm Order', 'sales', 'Xác nhận đơn hàng', NOW(), NOW()),
('SALES_CANCEL', 'Cancel Order', 'sales', 'Hủy đơn hàng', NOW(), NOW()),
('SALES_VIEW_DETAIL', 'View Order Detail', 'sales', 'Xem chi tiết đơn hàng', NOW(), NOW());

-- PAYMENT MANAGEMENT
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('PAYMENT_VIEW', 'View Payments', 'payment', 'Xem thanh toán', NOW(), NOW()),
('PAYMENT_CREATE', 'Create Payment', 'payment', 'Tạo thanh toán', NOW(), NOW()),
('PAYMENT_UPDATE', 'Update Payment', 'payment', 'Cập nhật thanh toán', NOW(), NOW()),
('PAYMENT_DELETE', 'Delete Payment', 'payment', 'Xóa thanh toán', NOW(), NOW()),
('PAYMENT_PROCESS', 'Process Payment', 'payment', 'Xử lý thanh toán', NOW(), NOW()),
('PAYMENT_REFUND', 'Refund Payment', 'payment', 'Hoàn tiền', NOW(), NOW());

-- WARRANTY MANAGEMENT
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('WARRANTY_VIEW', 'View Warranties', 'warranty', 'Xem bảo hành', NOW(), NOW()),
('WARRANTY_CREATE', 'Create Warranty', 'warranty', 'Tạo bảo hành', NOW(), NOW()),
('WARRANTY_UPDATE', 'Update Warranty', 'warranty', 'Cập nhật bảo hành', NOW(), NOW()),
('WARRANTY_DELETE', 'Delete Warranty', 'warranty', 'Xóa bảo hành', NOW(), NOW()),
('WARRANTY_ACTIVATE', 'Activate Warranty', 'warranty', 'Kích hoạt bảo hành', NOW(), NOW()),
('WARRANTY_DEACTIVATE', 'Deactivate Warranty', 'warranty', 'Vô hiệu hóa bảo hành', NOW(), NOW());

-- REPAIR TICKET MANAGEMENT
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('REPAIR_VIEW', 'View Repair Tickets', 'repair', 'Xem phiếu sửa chữa', NOW(), NOW()),
('REPAIR_CREATE', 'Create Repair Ticket', 'repair', 'Tạo phiếu sửa chữa', NOW(), NOW()),
('REPAIR_UPDATE', 'Update Repair Ticket', 'repair', 'Cập nhật phiếu sửa chữa', NOW(), NOW()),
('REPAIR_DELETE', 'Delete Repair Ticket', 'repair', 'Xóa phiếu sửa chữa', NOW(), NOW()),
('REPAIR_ASSIGN', 'Assign Repair', 'repair', 'Phân công sửa chữa', NOW(), NOW()),
('REPAIR_COMPLETE', 'Complete Repair', 'repair', 'Hoàn thành sửa chữa', NOW(), NOW());

-- CAMPAIGN MANAGEMENT
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('CAMPAIGN_VIEW', 'View Campaigns', 'campaign', 'Xem chiến dịch', NOW(), NOW()),
('CAMPAIGN_CREATE', 'Create Campaign', 'campaign', 'Tạo chiến dịch', NOW(), NOW()),
('CAMPAIGN_UPDATE', 'Update Campaign', 'campaign', 'Cập nhật chiến dịch', NOW(), NOW()),
('CAMPAIGN_DELETE', 'Delete Campaign', 'campaign', 'Xóa chiến dịch', NOW(), NOW()),
('CAMPAIGN_ACTIVATE', 'Activate Campaign', 'campaign', 'Kích hoạt chiến dịch', NOW(), NOW()),
('CAMPAIGN_DEACTIVATE', 'Deactivate Campaign', 'campaign', 'Vô hiệu hóa chiến dịch', NOW(), NOW());

-- LOYALTY MANAGEMENT
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('LOYALTY_VIEW', 'View Loyalty', 'loyalty', 'Xem chương trình khách hàng thân thiết', NOW(), NOW()),
('LOYALTY_CREATE', 'Create Loyalty', 'loyalty', 'Tạo chương trình khách hàng thân thiết', NOW(), NOW()),
('LOYALTY_UPDATE', 'Update Loyalty', 'loyalty', 'Cập nhật chương trình khách hàng thân thiết', NOW(), NOW()),
('LOYALTY_DELETE', 'Delete Loyalty', 'loyalty', 'Xóa chương trình khách hàng thân thiết', NOW(), NOW()),
('LOYALTY_POINTS_VIEW', 'View Points', 'loyalty', 'Xem điểm tích lũy', NOW(), NOW()),
('LOYALTY_POINTS_ADJUST', 'Adjust Points', 'loyalty', 'Điều chỉnh điểm tích lũy', NOW(), NOW());

-- INTERACTION MANAGEMENT
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('INTERACTION_VIEW', 'View Interactions', 'interaction', 'Xem tương tác', NOW(), NOW()),
('INTERACTION_CREATE', 'Create Interaction', 'interaction', 'Tạo tương tác', NOW(), NOW()),
('INTERACTION_UPDATE', 'Update Interaction', 'interaction', 'Cập nhật tương tác', NOW(), NOW()),
('INTERACTION_DELETE', 'Delete Interaction', 'interaction', 'Xóa tương tác', NOW(), NOW());

-- EMAIL MANAGEMENT
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('EMAIL_VIEW', 'View Emails', 'email', 'Xem email', NOW(), NOW()),
('EMAIL_SEND', 'Send Email', 'email', 'Gửi email', NOW(), NOW()),
('EMAIL_TEMPLATE_VIEW', 'View Templates', 'email', 'Xem mẫu email', NOW(), NOW()),
('EMAIL_TEMPLATE_CREATE', 'Create Template', 'email', 'Tạo mẫu email', NOW(), NOW()),
('EMAIL_TEMPLATE_UPDATE', 'Update Template', 'email', 'Cập nhật mẫu email', NOW(), NOW()),
('EMAIL_TEMPLATE_DELETE', 'Delete Template', 'email', 'Xóa mẫu email', NOW(), NOW());

-- TAG MANAGEMENT
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('TAG_VIEW', 'View Tags', 'tag', 'Xem thẻ', NOW(), NOW()),
('TAG_CREATE', 'Create Tag', 'tag', 'Tạo thẻ', NOW(), NOW()),
('TAG_UPDATE', 'Update Tag', 'tag', 'Cập nhật thẻ', NOW(), NOW()),
('TAG_DELETE', 'Delete Tag', 'tag', 'Xóa thẻ', NOW(), NOW());

-- STATISTICS & REPORTS
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('REPORT_VIEW', 'View Reports', 'report', 'Xem báo cáo', NOW(), NOW()),
('REPORT_SALES', 'Sales Report', 'report', 'Báo cáo bán hàng', NOW(), NOW()),
('REPORT_REVENUE', 'Revenue Report', 'report', 'Báo cáo doanh thu', NOW(), NOW()),
('REPORT_CUSTOMER', 'Customer Report', 'report', 'Báo cáo khách hàng', NOW(), NOW()),
('REPORT_PRODUCT', 'Product Report', 'report', 'Báo cáo sản phẩm', NOW(), NOW()),
('REPORT_STOCK', 'Stock Report', 'report', 'Báo cáo tồn kho', NOW(), NOW()),
('REPORT_DASHBOARD', 'Dashboard View', 'report', 'Xem dashboard', NOW(), NOW());

-- SYSTEM ADMINISTRATION
INSERT INTO permissions (code, name, module, description, created_at, updated_at) VALUES
('SYSTEM_VIEW', 'View System', 'system', 'Xem thông tin hệ thống', NOW(), NOW()),
('SYSTEM_CONFIG', 'System Configuration', 'system', 'Cấu hình hệ thống', NOW(), NOW()),
('SYSTEM_BACKUP', 'System Backup', 'system', 'Sao lưu hệ thống', NOW(), NOW()),
('SYSTEM_RESTORE', 'System Restore', 'system', 'Khôi phục hệ thống', NOW(), NOW()),
('SYSTEM_LOG', 'View System Logs', 'system', 'Xem log hệ thống', NOW(), NOW());

-- =====================================================
-- 2. TẠO ROLES
-- =====================================================

INSERT INTO roles (code, name, description, is_active, created_at, updated_at) VALUES
('ADMIN', 'Administrator', 'Quản trị viên hệ thống - có tất cả quyền', true, NOW(), NOW()),
('MANAGER', 'Manager', 'Quản lý - có quyền xem báo cáo và quản lý nghiệp vụ', true, NOW(), NOW()),
('SALES', 'Sales Staff', 'Nhân viên bán hàng - tạo đơn hàng và quản lý khách hàng', true, NOW(), NOW()),
('STAFF', 'Staff', 'Nhân viên - quyền cơ bản', true, NOW(), NOW()),
('PRODUCT_MANAGER', 'Product Manager', 'Quản lý sản phẩm - quản lý sản phẩm và tồn kho', true, NOW(), NOW()),
('CASHIER', 'Cashier', 'Thu ngân - xử lý thanh toán và tạo đơn hàng', true, NOW(), NOW()),
('TECHNICIAN', 'Technician', 'Kỹ thuật viên - quản lý sửa chữa và bảo hành', true, NOW(), NOW()),
('CUSTOMER_SERVICE', 'Customer Service', 'Chăm sóc khách hàng - quản lý khách hàng và tương tác', true, NOW(), NOW());

-- =====================================================
-- 3. GÁN PERMISSIONS CHO ROLES
-- =====================================================

-- ADMIN - Có tất cả quyền
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.code = 'ADMIN';

-- MANAGER - Quyền quản lý và báo cáo
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.code = 'MANAGER' 
AND p.code IN (
    'AUTH_LOGIN', 'AUTH_LOGOUT', 'AUTH_REFRESH', 'AUTH_CHANGE_PASSWORD',
    'USER_VIEW', 'USER_VIEW_PROFILE', 'USER_UPDATE_PROFILE',
    'PRODUCT_VIEW', 'PRODUCT_CREATE', 'PRODUCT_UPDATE', 'PRODUCT_DELETE',
    'PRODUCT_MODEL_VIEW', 'PRODUCT_MODEL_CREATE', 'PRODUCT_MODEL_UPDATE', 'PRODUCT_MODEL_DELETE',
    'VARIANT_VIEW', 'VARIANT_CREATE', 'VARIANT_UPDATE', 'VARIANT_DELETE', 'VARIANT_ACTIVATE', 'VARIANT_DEACTIVATE',
    'BRAND_VIEW', 'BRAND_CREATE', 'BRAND_UPDATE', 'BRAND_DELETE',
    'SPEC_VIEW', 'SPEC_CREATE', 'SPEC_UPDATE', 'SPEC_DELETE',
    'STOCK_VIEW', 'STOCK_CREATE', 'STOCK_UPDATE', 'STOCK_IMPORT', 'STOCK_EXPORT', 'STOCK_ADJUST',
    'SERIAL_VIEW', 'SERIAL_CREATE', 'SERIAL_UPDATE', 'SERIAL_DELETE', 'SERIAL_SCAN',
    'CUSTOMER_VIEW', 'CUSTOMER_CREATE', 'CUSTOMER_UPDATE', 'CUSTOMER_VIEW_DETAIL',
    'SALES_VIEW', 'SALES_CREATE', 'SALES_UPDATE', 'SALES_CONFIRM', 'SALES_CANCEL', 'SALES_VIEW_DETAIL',
    'PAYMENT_VIEW', 'PAYMENT_CREATE', 'PAYMENT_UPDATE', 'PAYMENT_PROCESS', 'PAYMENT_REFUND',
    'WARRANTY_VIEW', 'WARRANTY_CREATE', 'WARRANTY_UPDATE', 'WARRANTY_ACTIVATE', 'WARRANTY_DEACTIVATE',
    'REPAIR_VIEW', 'REPAIR_CREATE', 'REPAIR_UPDATE', 'REPAIR_ASSIGN', 'REPAIR_COMPLETE',
    'CAMPAIGN_VIEW', 'CAMPAIGN_CREATE', 'CAMPAIGN_UPDATE', 'CAMPAIGN_ACTIVATE', 'CAMPAIGN_DEACTIVATE',
    'LOYALTY_VIEW', 'LOYALTY_CREATE', 'LOYALTY_UPDATE', 'LOYALTY_POINTS_VIEW', 'LOYALTY_POINTS_ADJUST',
    'INTERACTION_VIEW', 'INTERACTION_CREATE', 'INTERACTION_UPDATE',
    'EMAIL_VIEW', 'EMAIL_SEND', 'EMAIL_TEMPLATE_VIEW', 'EMAIL_TEMPLATE_CREATE', 'EMAIL_TEMPLATE_UPDATE',
    'TAG_VIEW', 'TAG_CREATE', 'TAG_UPDATE',
    'REPORT_VIEW', 'REPORT_SALES', 'REPORT_REVENUE', 'REPORT_CUSTOMER', 'REPORT_PRODUCT', 'REPORT_STOCK', 'REPORT_DASHBOARD'
);

-- SALES - Quyền bán hàng
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.code = 'SALES' 
AND p.code IN (
    'AUTH_LOGIN', 'AUTH_LOGOUT', 'AUTH_REFRESH', 'AUTH_CHANGE_PASSWORD',
    'USER_VIEW_PROFILE', 'USER_UPDATE_PROFILE',
    'PRODUCT_VIEW', 'PRODUCT_MODEL_VIEW', 'VARIANT_VIEW',
    'BRAND_VIEW', 'SPEC_VIEW', 'STOCK_VIEW',
    'SERIAL_VIEW', 'SERIAL_SCAN',
    'CUSTOMER_VIEW', 'CUSTOMER_CREATE', 'CUSTOMER_UPDATE', 'CUSTOMER_VIEW_DETAIL',
    'SALES_VIEW', 'SALES_CREATE', 'SALES_UPDATE', 'SALES_CONFIRM', 'SALES_CANCEL', 'SALES_VIEW_DETAIL',
    'PAYMENT_VIEW', 'PAYMENT_CREATE', 'PAYMENT_PROCESS',
    'WARRANTY_VIEW', 'WARRANTY_CREATE',
    'REPAIR_VIEW', 'REPAIR_CREATE', 'REPAIR_UPDATE',
    'CAMPAIGN_VIEW',
    'LOYALTY_VIEW', 'LOYALTY_POINTS_VIEW',
    'INTERACTION_VIEW', 'INTERACTION_CREATE', 'INTERACTION_UPDATE',
    'EMAIL_VIEW', 'EMAIL_SEND',
    'TAG_VIEW',
    'REPORT_VIEW', 'REPORT_SALES', 'REPORT_DASHBOARD'
);

-- STAFF - Quyền cơ bản
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.code = 'STAFF' 
AND p.code IN (
    'AUTH_LOGIN', 'AUTH_LOGOUT', 'AUTH_REFRESH', 'AUTH_CHANGE_PASSWORD',
    'USER_VIEW_PROFILE', 'USER_UPDATE_PROFILE',
    'PRODUCT_VIEW', 'PRODUCT_MODEL_VIEW', 'VARIANT_VIEW',
    'BRAND_VIEW', 'SPEC_VIEW', 'STOCK_VIEW',
    'SERIAL_VIEW', 'SERIAL_SCAN',
    'CUSTOMER_VIEW', 'CUSTOMER_VIEW_DETAIL',
    'SALES_VIEW', 'SALES_VIEW_DETAIL',
    'PAYMENT_VIEW',
    'WARRANTY_VIEW',
    'REPAIR_VIEW', 'REPAIR_CREATE', 'REPAIR_UPDATE', 'REPAIR_COMPLETE',
    'INTERACTION_VIEW', 'INTERACTION_CREATE',
    'EMAIL_VIEW',
    'TAG_VIEW',
    'REPORT_VIEW'
);

-- PRODUCT_MANAGER - Quyền quản lý sản phẩm
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.code = 'PRODUCT_MANAGER' 
AND p.code IN (
    'AUTH_LOGIN', 'AUTH_LOGOUT', 'AUTH_REFRESH', 'AUTH_CHANGE_PASSWORD',
    'USER_VIEW_PROFILE', 'USER_UPDATE_PROFILE',
    'PRODUCT_VIEW', 'PRODUCT_CREATE', 'PRODUCT_UPDATE', 'PRODUCT_DELETE',
    'PRODUCT_MODEL_VIEW', 'PRODUCT_MODEL_CREATE', 'PRODUCT_MODEL_UPDATE', 'PRODUCT_MODEL_DELETE',
    'VARIANT_VIEW', 'VARIANT_CREATE', 'VARIANT_UPDATE', 'VARIANT_DELETE', 'VARIANT_ACTIVATE', 'VARIANT_DEACTIVATE',
    'BRAND_VIEW', 'BRAND_CREATE', 'BRAND_UPDATE', 'BRAND_DELETE',
    'SPEC_VIEW', 'SPEC_CREATE', 'SPEC_UPDATE', 'SPEC_DELETE',
    'STOCK_VIEW', 'STOCK_CREATE', 'STOCK_UPDATE', 'STOCK_IMPORT', 'STOCK_EXPORT', 'STOCK_ADJUST',
    'SERIAL_VIEW', 'SERIAL_CREATE', 'SERIAL_UPDATE', 'SERIAL_DELETE', 'SERIAL_SCAN',
    'CUSTOMER_VIEW', 'CUSTOMER_VIEW_DETAIL',
    'SALES_VIEW', 'SALES_VIEW_DETAIL',
    'WARRANTY_VIEW', 'WARRANTY_CREATE', 'WARRANTY_UPDATE', 'WARRANTY_ACTIVATE', 'WARRANTY_DEACTIVATE',
    'TAG_VIEW', 'TAG_CREATE', 'TAG_UPDATE',
    'REPORT_VIEW', 'REPORT_PRODUCT', 'REPORT_STOCK', 'REPORT_DASHBOARD'
);

-- CASHIER - Quyền thu ngân
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.code = 'CASHIER' 
AND p.code IN (
    'AUTH_LOGIN', 'AUTH_LOGOUT', 'AUTH_REFRESH', 'AUTH_CHANGE_PASSWORD',
    'USER_VIEW_PROFILE', 'USER_UPDATE_PROFILE',
    'PRODUCT_VIEW', 'PRODUCT_MODEL_VIEW', 'VARIANT_VIEW',
    'BRAND_VIEW', 'SPEC_VIEW', 'STOCK_VIEW',
    'SERIAL_VIEW', 'SERIAL_SCAN',
    'CUSTOMER_VIEW', 'CUSTOMER_CREATE', 'CUSTOMER_UPDATE', 'CUSTOMER_VIEW_DETAIL',
    'SALES_VIEW', 'SALES_CREATE', 'SALES_UPDATE', 'SALES_CONFIRM', 'SALES_VIEW_DETAIL',
    'PAYMENT_VIEW', 'PAYMENT_CREATE', 'PAYMENT_PROCESS', 'PAYMENT_REFUND',
    'WARRANTY_VIEW', 'WARRANTY_CREATE',
    'INTERACTION_VIEW', 'INTERACTION_CREATE',
    'EMAIL_VIEW', 'EMAIL_SEND',
    'TAG_VIEW',
    'REPORT_VIEW', 'REPORT_SALES'
);

-- TECHNICIAN - Quyền kỹ thuật viên
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.code = 'TECHNICIAN' 
AND p.code IN (
    'AUTH_LOGIN', 'AUTH_LOGOUT', 'AUTH_REFRESH', 'AUTH_CHANGE_PASSWORD',
    'USER_VIEW_PROFILE', 'USER_UPDATE_PROFILE',
    'PRODUCT_VIEW', 'PRODUCT_MODEL_VIEW', 'VARIANT_VIEW',
    'BRAND_VIEW', 'SPEC_VIEW', 'STOCK_VIEW',
    'SERIAL_VIEW', 'SERIAL_CREATE', 'SERIAL_UPDATE', 'SERIAL_DELETE', 'SERIAL_SCAN',
    'CUSTOMER_VIEW', 'CUSTOMER_VIEW_DETAIL',
    'WARRANTY_VIEW', 'WARRANTY_CREATE', 'WARRANTY_UPDATE', 'WARRANTY_ACTIVATE', 'WARRANTY_DEACTIVATE',
    'REPAIR_VIEW', 'REPAIR_CREATE', 'REPAIR_UPDATE', 'REPAIR_DELETE', 'REPAIR_ASSIGN', 'REPAIR_COMPLETE',
    'INTERACTION_VIEW', 'INTERACTION_CREATE', 'INTERACTION_UPDATE',
    'EMAIL_VIEW', 'EMAIL_SEND',
    'TAG_VIEW',
    'REPORT_VIEW'
);

-- CUSTOMER_SERVICE - Quyền chăm sóc khách hàng
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.code = 'CUSTOMER_SERVICE' 
AND p.code IN (
    'AUTH_LOGIN', 'AUTH_LOGOUT', 'AUTH_REFRESH', 'AUTH_CHANGE_PASSWORD',
    'USER_VIEW_PROFILE', 'USER_UPDATE_PROFILE',
    'CUSTOMER_VIEW', 'CUSTOMER_CREATE', 'CUSTOMER_UPDATE', 'CUSTOMER_VIEW_DETAIL',
    'SALES_VIEW', 'SALES_VIEW_DETAIL',
    'PAYMENT_VIEW',
    'WARRANTY_VIEW', 'WARRANTY_CREATE',
    'CAMPAIGN_VIEW', 'CAMPAIGN_CREATE', 'CAMPAIGN_UPDATE', 'CAMPAIGN_ACTIVATE', 'CAMPAIGN_DEACTIVATE',
    'LOYALTY_VIEW', 'LOYALTY_CREATE', 'LOYALTY_UPDATE', 'LOYALTY_POINTS_VIEW', 'LOYALTY_POINTS_ADJUST',
    'INTERACTION_VIEW', 'INTERACTION_CREATE', 'INTERACTION_UPDATE', 'INTERACTION_DELETE',
    'EMAIL_VIEW', 'EMAIL_SEND', 'EMAIL_TEMPLATE_VIEW', 'EMAIL_TEMPLATE_CREATE', 'EMAIL_TEMPLATE_UPDATE',
    'TAG_VIEW', 'TAG_CREATE', 'TAG_UPDATE',
    'REPORT_VIEW', 'REPORT_CUSTOMER'
);

-- =====================================================
-- 4. TẠO ADMIN USER MẶC ĐỊNH
-- =====================================================

-- Tạo admin user (mật khẩu: admin123)
INSERT INTO users (full_name, email, phone, username, password, is_active, created_at, updated_at) VALUES
('System Administrator', 'admin@crm.com', '+84901234567', 'admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDi', true, NOW(), NOW());

-- Gán role ADMIN cho user admin
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u, roles r
WHERE u.username = 'admin' AND r.code = 'ADMIN';

-- =====================================================
-- HOÀN THÀNH KHỞI TẠO
-- =====================================================

-- Kiểm tra kết quả
SELECT 'Permissions created:' as info, COUNT(*) as count FROM permissions
UNION ALL
SELECT 'Roles created:', COUNT(*) FROM roles
UNION ALL
SELECT 'Role-Permission mappings:', COUNT(*) FROM role_permissions
UNION ALL
SELECT 'Admin user created:', COUNT(*) FROM users WHERE username = 'admin'
UNION ALL
SELECT 'Admin role assigned:', COUNT(*) FROM user_roles ur 
JOIN users u ON ur.user_id = u.id 
JOIN roles r ON ur.role_id = r.id 
WHERE u.username = 'admin' AND r.code = 'ADMIN';

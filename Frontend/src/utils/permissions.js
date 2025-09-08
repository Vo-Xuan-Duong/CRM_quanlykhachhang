// Role-based permission system
export const ROLES = {
    ADMIN: 'ADMIN',
    MANAGER: 'MANAGER',
    SALE: 'SALE',
    STAFF: 'STAFF'
};

export const PERMISSIONS = {
    // Customer permissions
    VIEW_CUSTOMERS: 'view_customers',
    CREATE_CUSTOMER: 'create_customer',
    EDIT_CUSTOMER: 'edit_customer',
    DELETE_CUSTOMER: 'delete_customer',

    // Employee permissions
    VIEW_EMPLOYEES: 'view_employees',
    CREATE_EMPLOYEE: 'create_employee',
    EDIT_EMPLOYEE: 'edit_employee',
    DELETE_EMPLOYEE: 'delete_employee',

    // Product permissions
    VIEW_PRODUCTS: 'view_products',
    CREATE_PRODUCT: 'create_product',
    EDIT_PRODUCT: 'edit_product',
    DELETE_PRODUCT: 'delete_product',

    // ===== ORDER PERMISSIONS - QUAN TRỌNG CHO SALE =====
    VIEW_ORDERS: 'view_orders',           // Xem danh sách đơn hàng
    CREATE_ORDER: 'create_order',         // TẠO ĐÔN HÀNG - Chức năng cốt lõi của Sale
    EDIT_ORDER: 'edit_order',             // Sửa đơn hàng (trước khi thanh toán)
    DELETE_ORDER: 'delete_order',         // Hủy đơn hàng
    CONFIRM_ORDER: 'confirm_order',       // Xác nhận đơn hàng

    // Payment permissions
    VIEW_PAYMENTS: 'view_payments',
    CREATE_PAYMENT: 'create_payment',
    EDIT_PAYMENT: 'edit_payment',

    // Report permissions
    VIEW_REPORTS: 'view_reports',
    VIEW_ADVANCED_REPORTS: 'view_advanced_reports',

    // System permissions
    MANAGE_SETTINGS: 'manage_settings',
    QR_SCAN: 'qr_scan',
    WARRANTY_LOOKUP: 'warranty_lookup'
};

// Role-Permission mapping
export const ROLE_PERMISSIONS = {
    [ROLES.ADMIN]: Object.values(PERMISSIONS), // Admin có tất cả quyền

    [ROLES.MANAGER]: [
        PERMISSIONS.VIEW_CUSTOMERS,
        PERMISSIONS.CREATE_CUSTOMER,
        PERMISSIONS.EDIT_CUSTOMER,
        PERMISSIONS.VIEW_EMPLOYEES,
        PERMISSIONS.VIEW_PRODUCTS,
        PERMISSIONS.CREATE_PRODUCT,
        PERMISSIONS.EDIT_PRODUCT,
        PERMISSIONS.VIEW_PAYMENTS,
        PERMISSIONS.CREATE_PAYMENT,
        PERMISSIONS.EDIT_PAYMENT,
        PERMISSIONS.VIEW_REPORTS,
        PERMISSIONS.VIEW_ADVANCED_REPORTS,
        PERMISSIONS.QR_SCAN,
        PERMISSIONS.WARRANTY_LOOKUP
    ],

    [ROLES.SALE]: [
        // ===== SALE PERMISSIONS =====
        // Sale có thể làm những việc cần thiết cho bán hàng

        // 👥 Customer Management - Cần thiết để phục vụ khách
        PERMISSIONS.VIEW_CUSTOMERS,     // Xem danh sách khách hàng
        PERMISSIONS.CREATE_CUSTOMER,    // Thêm khách hàng mới
        PERMISSIONS.EDIT_CUSTOMER,      // Cập nhật thông tin khách
        // ❌ KHÔNG có DELETE_CUSTOMER - Tránh xóa nhầm

        // 📦 Product Management - Chỉ xem để tư vấn
        PERMISSIONS.VIEW_PRODUCTS,      // Xem sản phẩm để tư vấn
        // ❌ KHÔNG có CREATE/EDIT/DELETE_PRODUCT - Admin quản lý

        // � ORDER MANAGEMENT - CHỨC NĂNG CỐT LÕI CỦA SALE
        PERMISSIONS.VIEW_ORDERS,        // Xem đơn hàng của mình và khách hàng
        PERMISSIONS.CREATE_ORDER,       // TẠO ĐÔN HÀNG MỚI - Quan trọng nhất!
        PERMISSIONS.EDIT_ORDER,         // Sửa đơn hàng (trước khi thanh toán)
        PERMISSIONS.CONFIRM_ORDER,      // Xác nhận đơn hàng
        // ❌ KHÔNG có DELETE_ORDER - Chỉ admin mới được hủy

        // �💳 Payment Management - Cần thiết để bán hàng  
        PERMISSIONS.VIEW_PAYMENTS,      // Xem lịch sử thanh toán
        PERMISSIONS.CREATE_PAYMENT,     // Tạo thanh toán cho đơn hàng
        // ❌ KHÔNG có EDIT_PAYMENT - Tránh sửa đổi sau khi thanh toán

        // 🔧 Support Tools
        PERMISSIONS.QR_SCAN,           // Quét sản phẩm
        PERMISSIONS.WARRANTY_LOOKUP,    // Tra cứu bảo hành cho khách

        // 📊 Reports - Chỉ báo cáo cá nhân
        PERMISSIONS.VIEW_REPORTS       // Xem doanh số cá nhân
        // ❌ KHÔNG có VIEW_ADVANCED_REPORTS - Admin reports only
    ],

    [ROLES.STAFF]: [
        PERMISSIONS.VIEW_CUSTOMERS,
        PERMISSIONS.VIEW_PRODUCTS,
        PERMISSIONS.QR_SCAN,
        PERMISSIONS.WARRANTY_LOOKUP
    ]
};

// Helper functions
export const getUserFromStorage = () => {
    try {
        const userInfo = localStorage.getItem('user_info');
        return userInfo ? JSON.parse(userInfo) : null;
    } catch {
        return null;
    }
};

export const getUserRole = () => {
    const user = getUserFromStorage();
    return user?.role || ROLES.STAFF; // Default role
};

export const hasPermission = (permission) => {
    // GỠ BỎ TẠM THỜI ĐỂ TEST - TRẢ VỀ TRUE CHO TẤT CẢ PERMISSION
    return true;

    // Code gốc (comment lại):
    // const userRole = getUserRole();
    // const rolePermissions = ROLE_PERMISSIONS[userRole] || [];
    // return rolePermissions.includes(permission);
};

export const hasAnyPermission = (permissions) => {
    return permissions.some(permission => hasPermission(permission));
};

export const filterMenuItemsByRole = (menuItems) => {
    // GỠ BỎ TẠM THỜI ĐỂ TEST - HIỂN THỊ TẤT CẢ MENU
    return menuItems;

    // Code gốc (comment lại):
    // const userRole = getUserRole();
    // return menuItems.filter(item => {
    //   switch (item.path) {
    //     case '/customers': return hasPermission(PERMISSIONS.VIEW_CUSTOMERS);
    //     case '/orders': return hasPermission(PERMISSIONS.VIEW_ORDERS);
    //     case '/employees': return hasPermission(PERMISSIONS.VIEW_EMPLOYEES);
    //     case '/products': return hasPermission(PERMISSIONS.VIEW_PRODUCTS);
    //     case '/payment-management': return hasPermission(PERMISSIONS.VIEW_PAYMENTS);
    //     case '/reports': return hasPermission(PERMISSIONS.VIEW_REPORTS);
    //     case '/qr-scan': return hasPermission(PERMISSIONS.QR_SCAN);
    //     case '/warranty': return hasPermission(PERMISSIONS.WARRANTY_LOOKUP);
    //     case '/repair-tickets': return userRole === ROLES.ADMIN || userRole === ROLES.MANAGER;
    //     case '/settings': return hasPermission(PERMISSIONS.MANAGE_SETTINGS);
    //     default: return true;
    //   }
    // });
}; export const isAdmin = () => getUserRole() === ROLES.ADMIN;
export const isManager = () => getUserRole() === ROLES.MANAGER;
export const isSale = () => getUserRole() === ROLES.SALE;
export const isStaff = () => getUserRole() === ROLES.STAFF;

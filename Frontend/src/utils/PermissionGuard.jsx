import { hasPermission, PERMISSIONS } from "../utils/permissions";

// Component để check permission trước khi render
export const PermissionGuard = ({ permission, children, fallback = null }) => {
    if (!hasPermission(permission)) {
        return fallback;
    }
    return children;
};

// Hook để check multiple permissions
export const usePermissions = (permissions = []) => {
    const checkPermission = (permission) => hasPermission(permission);
    const checkAnyPermission = (perms) => perms.some(checkPermission);
    const checkAllPermissions = (perms) => perms.every(checkPermission);

    return {
        checkPermission,
        checkAnyPermission,
        checkAllPermissions,
        canViewCustomers: checkPermission(PERMISSIONS.VIEW_CUSTOMERS),
        canCreateCustomer: checkPermission(PERMISSIONS.CREATE_CUSTOMER),
        canEditCustomer: checkPermission(PERMISSIONS.EDIT_CUSTOMER),
        canDeleteCustomer: checkPermission(PERMISSIONS.DELETE_CUSTOMER),

        // Order permissions
        canViewOrders: checkPermission(PERMISSIONS.VIEW_ORDERS),
        canCreateOrder: checkPermission(PERMISSIONS.CREATE_ORDER),
        canEditOrder: checkPermission(PERMISSIONS.EDIT_ORDER),
        canDeleteOrder: checkPermission(PERMISSIONS.DELETE_ORDER),
        canConfirmOrder: checkPermission(PERMISSIONS.CONFIRM_ORDER),

        canViewEmployees: checkPermission(PERMISSIONS.VIEW_EMPLOYEES),
        canCreateEmployee: checkPermission(PERMISSIONS.CREATE_EMPLOYEE),
        canEditEmployee: checkPermission(PERMISSIONS.EDIT_EMPLOYEE),
        canDeleteEmployee: checkPermission(PERMISSIONS.DELETE_EMPLOYEE),
        canViewProducts: checkPermission(PERMISSIONS.VIEW_PRODUCTS),
        canCreateProduct: checkPermission(PERMISSIONS.CREATE_PRODUCT),
        canEditProduct: checkPermission(PERMISSIONS.EDIT_PRODUCT),
        canDeleteProduct: checkPermission(PERMISSIONS.DELETE_PRODUCT),
        canViewPayments: checkPermission(PERMISSIONS.VIEW_PAYMENTS),
        canCreatePayment: checkPermission(PERMISSIONS.CREATE_PAYMENT),
        canEditPayment: checkPermission(PERMISSIONS.EDIT_PAYMENT),
        canViewReports: checkPermission(PERMISSIONS.VIEW_REPORTS),
        canViewAdvancedReports: checkPermission(PERMISSIONS.VIEW_ADVANCED_REPORTS),
        canManageSettings: checkPermission(PERMISSIONS.MANAGE_SETTINGS),
        canQRScan: checkPermission(PERMISSIONS.QR_SCAN),
        canWarrantyLookup: checkPermission(PERMISSIONS.WARRANTY_LOOKUP)
    };
};

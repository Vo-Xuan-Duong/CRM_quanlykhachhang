import { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { isAuthenticated } from "./utils/auth";

// Demo Components for UI Testing
import CustomerFormDemo from "./components/CustomerFormDemo.jsx";
import DigitalWarrantyDemo from "./components/DigitalWarrantyDemo.jsx";
import QRCodeTest from "./components/QRCodeTest.jsx";

// PrivateRoute: kiểm tra đăng nhập, nếu chưa thì chuyển hướng về /login
function PrivateRoute({ children }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

// Components
import Sidebar from "./components/Sidebar/Sidebar.jsx";
import Header from "./components/Header/Header.jsx";

import "./components/Sidebar/Sidebar.css";

// Pages
import CustomerManagement from "./pages/CustomerManagement/CustomerManagement.jsx";
import CustomerForm from "./pages/CustomerManagement/CustomerForm/CustomerForm.jsx";
import CustomerDetailModal from "./pages/CustomerManagement/CustomerDetailModal/CustomerDetailModal.jsx";
import CustomerDetailPage from "./pages/CustomerManagement/CustomerDetailPage/CustomerDetailPage.jsx";
import AdvancedSearch from "./pages/CustomerManagement/AdvancedSearch/AdvancedSearch.jsx";
import AdvancedReports from "./pages/AdvancedReports/AdvancedReports.jsx";
import DataSync from "./pages/DataSync/DataSync.jsx";
import AuthContainer from "./components/Login/AuthContainer.jsx";

import ForgotPassword from "./components/Login/ForgotPassword.jsx";
import QRScanPage from "./pages/QRScan/QRScanPage.jsx";
import EcommerManagement from "./pages/EcommerceDashboard/EcommerceDashboard.jsx";
import WarrantyLookup from "./pages/Warranty/WarrantyLookup.jsx";
import RepairTickets from "./pages/Repair/RepairTickets.jsx";
import ProductPage from "./pages/ProductPage/ProductPage.jsx";
import EmployeeManagement from "./pages/EmployeeManagement/EmployeeManagement.jsx";
import PaymentManagement from "./pages/PaymentManagement/PaymentManagement.jsx";
import OrderManagement from "./pages/OrderManagement/OrderManagement.jsx"; // 🛒 IMPORT ORDER MANAGEMENT
import CreateOrder from "./pages/OrderManagement/CreateOrder.jsx"; // 🛒 IMPORT CREATE ORDER
function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  const location = useLocation();
  // Ẩn Header/Sidebar cho các trang auth
  const isAuthPage = /^\/(login|register|forgot-password|reset-password)$/.test(location.pathname);

  return (
    <div>
      {!isAuthPage && <Header onMenuClick={toggleSidebar} />}
      {!isAuthPage && <Sidebar isOpen={isSidebarOpen} />}

      <main className={!isAuthPage ? "main-content" : ""}>
        <Routes>
          {/* Redirect root */}
          <Route path="/" element={<Navigate to="/digital-warranty-demo" replace />} />

          {/* Demo Routes for UI Testing */}
          <Route path="/customer-form-demo" element={<CustomerFormDemo />} />
          <Route path="/digital-warranty-demo" element={<DigitalWarrantyDemo />} />
          <Route path="/qr-test" element={<QRCodeTest />} />

          {/* Auth */}
          <Route path="/login" element={<AuthContainer />} />
          <Route path="/register" element={<AuthContainer />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Các route cần đăng nhập */}
          <Route path="/customers" element={<PrivateRoute><CustomerManagement /></PrivateRoute>} />
          <Route path="/customer-form" element={<PrivateRoute><CustomerForm /></PrivateRoute>} />
          <Route path="/customers/:id" element={<PrivateRoute><CustomerDetailPage /></PrivateRoute>} />
          <Route path="/customer/:id" element={<PrivateRoute><CustomerDetailModal /></PrivateRoute>} />
          <Route path="/advanced-search" element={<PrivateRoute><AdvancedSearch /></PrivateRoute>} />
          <Route path="/advanced-reports" element={<PrivateRoute><AdvancedReports /></PrivateRoute>} />
          <Route path="/data-sync" element={<PrivateRoute><DataSync /></PrivateRoute>} />
          <Route path="/qr-scan" element={<PrivateRoute><QRScanPage /></PrivateRoute>} />
          <Route path="/reports" element={<PrivateRoute><EcommerManagement /></PrivateRoute>} />
          <Route path="/warranty" element={<PrivateRoute><WarrantyLookup /></PrivateRoute>} />
          <Route path="/payment" element={<PrivateRoute><PaymentManagement /></PrivateRoute>} />
          <Route path="/repair-tickets" element={<PrivateRoute><RepairTickets /></PrivateRoute>} />
          <Route path="/products" element={<PrivateRoute><ProductPage /></PrivateRoute>} />
          <Route path="/employees" element={<PrivateRoute><EmployeeManagement /></PrivateRoute>} />
          <Route path="/payment-management" element={<PrivateRoute><PaymentManagement /></PrivateRoute>} />
          <Route path="/orders" element={<PrivateRoute><OrderManagement /></PrivateRoute>} />
          <Route path="/orders/create" element={<PrivateRoute><CreateOrder /></PrivateRoute>} />

          {/* 404 */}
          <Route path="*" element={<h1>404 - Không tìm thấy trang</h1>} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}

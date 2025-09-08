import "./Sidebar.css";
import { FaHome, FaUsers, FaQrcode, FaMoneyBillWave, FaShieldAlt, FaChartBar, FaBox, FaUserCog, FaCog } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import { FaScrewdriverWrench, FaCartShopping } from "react-icons/fa6";
import { filterMenuItemsByRole, getUserRole } from "../../utils/permissions";
import { useMemo } from "react";

const allMenuItems = [
  { title: "Trang chủ", icon: <FaHome />, path: "/reports", end: true },
  { title: "Quản lý khách hàng", icon: <FaUsers />, path: "/customers" },
  { title: "Quản lý đơn hàng", icon: <FaCartShopping />, path: "/orders" }, // 🛒 THÊM MENU ĐƠN HÀNG
  { title: "Quét mã QR/Barcode", icon: <FaQrcode />, path: "/qr-scan" },
  { title: "Quản lý thanh toán", icon: <FaMoneyBillWave />, path: "/payment-management" },
  { title: "Quản lý bảo hành", icon: <FaShieldAlt />, path: "/warranty" },
 
  { title: "Quản lý sản phẩm", icon: <FaBox />, path: "/products" },
  { title: "Quản lý nhân viên", icon: <FaUserCog />, path: "/employees" },
  { title: "Quản lý phiếu sửa chữa", icon: <FaScrewdriverWrench />, path: "/repair-tickets" },
  { title: "Cài đặt", icon: <FaCog />, path: "/settings" },
];

export default function Sidebar({ isOpen = false }) {
  // Filter menu items based on user role
  const menuItems = useMemo(() => {
    return filterMenuItemsByRole(allMenuItems);
  }, []);

  const userRole = getUserRole();
  return (
    <div className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        📱 Quản lý cửa hàng
        <div style={{ fontSize: '12px', opacity: 0.7, marginTop: '4px' }}>
          Role: {userRole}
        </div>
      </div>
      <nav>
        {menuItems.map((item, index) => (
          <NavLink
            key={index}
            to={item.path}
            className={({ isActive }) =>
              `menu-item ${isActive ? "active" : ""}`
            }
          >
            <span className="menu-icon">{item.icon}</span>
            <span>{item.title}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

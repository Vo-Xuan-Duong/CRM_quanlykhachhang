import "./Header.css";
import { FaChevronDown, FaSearch, FaBell, FaUserCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useEffect, useMemo, useRef, useState } from "react";

/** ===== Auth helpers ===== */
function readAuth() {
  console.log("Reading auth from localStorage", window.location.href);

  try {
    const token = localStorage.getItem("access_token");
    const rawUser = localStorage.getItem("auth_user");
    const user = rawUser ? JSON.parse(rawUser) : null;
    const username =
      user?.username ||
      user?.fullName ||
      (user?.email ? user.email.split("@")[0] : "") ||
      "";
    console.log("Read auth:", { token, user, username });
    return { isLoggedIn: !!token, user, username };
  } catch {
    return { isLoggedIn: false, user: null, username: "" };
  }
}


const LS_KEY = "crm_notifications";

function seedNotificationsIfEmpty() {
  const exist = localStorage.getItem(LS_KEY);
  if (!exist) {
    const demo = [
      {
        id: "n1",
        title: "Đơn hàng #1024 đã thanh toán",
        href: "/orders/1024",
        time: "2 phút trước",
        unread: true,
      },
      {
        id: "n2",
        title: "Ticket sửa chữa #RK-771 chuyển sang WAIT_PARTS",
        href: "/repair-tickets/RK-771",
        time: "15 phút trước",
        unread: true,
      },
      {
        id: "n3",
        title: "Khách mới: Nguyễn Văn A",
        href: "/customers/203",
        time: "Hôm nay 09:12",
        unread: false,
      },
    ];
    localStorage.setItem(LS_KEY, JSON.stringify(demo));
  }
}

function readNotifications() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function Header({ onMenuClick, onSearch }) {
  const navigate = useNavigate();

  // --- Auth ---
  const [auth, setAuth] = useState(readAuth);
  useEffect(() => {
    setAuth(readAuth());
  }, []);

  useEffect(() => {
    const handleAuthChange = () => setAuth(readAuth());
    window.addEventListener("auth:changed", handleAuthChange);
    window.addEventListener("storage", handleAuthChange);
    return () => {
      window.removeEventListener("auth:changed", handleAuthChange);
      window.removeEventListener("storage", handleAuthChange);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    window.dispatchEvent(new Event("auth:changed"));
    navigate("/login");
  };

  // --- Search ---
  const [query, setQuery] = useState("");
  const runSearch = () => {
    const q = query.trim();
    if (!q) return;
    // Nếu parent truyền onSearch, ưu tiên gọi
    if (typeof onSearch === "function") onSearch(q);
    // Điều hướng sang trang kết quả (tạo route /search nếu chưa có)
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  // --- Notifications ---
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState(() => {
    seedNotificationsIfEmpty();
    return readNotifications();
  });
  const notifBtnRef = useRef(null);
  const notifPanelRef = useRef(null);

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  const toggleNotif = () => setNotifOpen((v) => !v);

  const closeNotif = () => setNotifOpen(false);

  // đóng dropdown khi click ra ngoài
  useEffect(() => {
    function onClickOutside(e) {
      if (
        notifOpen &&
        notifPanelRef.current &&
        !notifPanelRef.current.contains(e.target) &&
        notifBtnRef.current &&
        !notifBtnRef.current.contains(e.target)
      ) {
        setNotifOpen(false);
      }
    }
    function onEsc(e) {
      if (e.key === "Escape") setNotifOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [notifOpen]);

  const markAllRead = () => {
    const next = notifications.map((n) => ({ ...n, unread: false }));
    setNotifications(next);
    localStorage.setItem(LS_KEY, JSON.stringify(next));
  };

  const openItem = (n) => {
    // Đánh dấu đã đọc + điều hướng
    const next = notifications.map((x) =>
      x.id === n.id ? { ...x, unread: false } : x
    );
    setNotifications(next);
    localStorage.setItem(LS_KEY, JSON.stringify(next));
    setNotifOpen(false);
    if (n.href) navigate(n.href);
  };

  return (
    <header className="header">
      <div
        className="header-left"
        onClick={onMenuClick}
        style={{ cursor: "pointer" }}
      >
        <span className="office-name">CRM</span>
        <FaChevronDown style={{ marginLeft: 4 }} size={15} />
      </div>

      {/* SEARCH */}
      <div className="header-search">
        <button
          className="search-icon-button"
          aria-label="Tìm kiếm"
          onClick={runSearch}
        >
          <FaSearch size={15} />
        </button>
        <input
          className="search-input"
          type="text"
          value={query}
      
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && runSearch()}
          placeholder="Tìm kiếm khách hàng, sản phẩm, hợp đồng, công việc..."
        />
      </div>

      {/* RIGHT */}
      <div className="header-right">
        {/* NOTIFICATIONS */}
        <button
          ref={notifBtnRef}
          className="notif-btn"
          aria-label="Thông báo"
          onClick={toggleNotif}
        >
          <FaBell size={18} />
          {unreadCount > 0 && (
            <span className="notif-badge" aria-label={`${unreadCount} chưa đọc`}>
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        {notifOpen && (
          <div ref={notifPanelRef} className="notif-dropdown">
            <div className="notif-header">
              <span>Thông báo</span>
              {unreadCount > 0 && (
                <button className="mark-all-btn" onClick={markAllRead}>
                  Đánh dấu đã đọc
                </button>
              )}
            </div>
            <ul className="notif-list">
              {notifications.length === 0 ? (
                <li className="notif-empty">Chưa có thông báo</li>
              ) : (
                notifications.map((n) => (
                  <li
                    key={n.id}
                    className={`notif-item ${n.unread ? "unread" : ""}`}
                    onClick={() => openItem(n)}
                  >
                    <div className="notif-title">{n.title}</div>
                    <div className="notif-time">{n.time}</div>
                  </li>
                ))
              )}
            </ul>
            <div className="notif-footer">
              <button
                className="view-all-btn"
                onClick={() => {
                  closeNotif();
                  navigate("/notifications");
                }}
              >
                Xem tất cả
              </button>
            </div>
          </div>
        )}

        {/* USER / AUTH */}
        {auth.isLoggedIn ? (
          <div className="user-chip">
            <FaUserCircle className="user-icon" size={22} />
            <span className="username" title={auth.username}>
              {auth.username || "Nhân viên"}
            </span>
            <button className="logout-link" onClick={handleLogout}>
              Đăng xuất
            </button>
          </div>
        ) : (
          <>
            <button className="login-btn" onClick={() => navigate("/login")}>
              Đăng nhập
            </button>
            <button className="register-btn" onClick={() => navigate("/register")}>
              Đăng ký
            </button>
          </>
        )}
      </div>
    </header>
  );
}

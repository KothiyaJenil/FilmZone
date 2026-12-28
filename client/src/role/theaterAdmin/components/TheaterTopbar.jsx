import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  Building2,
  ChevronDown,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  User,
} from "lucide-react";
import { Link, useNavigate } from "react-router";
import ThemeToggle from "../../../common/components/ThemeToggle";
import useAuthStore from "../../../store/useAuthStore";
import { THEATER_ADMIN_NAV_ITEMS } from "../config/theaterAdminNav";

export default function TheaterTopbar({
  collapsed = false,
  onToggleCollapse,
  onOpenMobile,
  unreadNotifications = 0,
  onLogout,
}) {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const searchRef = useRef(null);
  const menuRef = useRef(null);

  const filteredOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return THEATER_ADMIN_NAV_ITEMS.slice(0, 6);
    return THEATER_ADMIN_NAV_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.section.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const displayName = user?.name || user?.username || "Theater Admin";
  const email = user?.email || "";
  const role = user?.role || "THEATER_ADMIN";
  const avatarUrl =
    user?.avatarUrl || user?.avatar || user?.profilePicture || "";

  const handleJump = (route) => {
    setSearchQuery("");
    setSearchOpen(false);
    navigate(route);
  };

  return (
    <header className="fz-ta-topbar fz-glass no-print d-flex align-items-center justify-content-between gap-2 px-3 px-md-4">
      {/* Left: Sidebar Toggles + Module Jump */}
      <div className="d-flex align-items-center gap-2 flex-grow-1 min-w-0">
        <button
          type="button"
          className="fz-ta-icon-btn d-none d-lg-inline-flex"
          onClick={onToggleCollapse}
          title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeftOpen size={18} aria-hidden="true" />
          ) : (
            <PanelLeftClose size={18} aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          className="fz-ta-icon-btn d-inline-flex d-lg-none"
          onClick={onOpenMobile}
          aria-label="Open navigation"
        >
          <Menu size={20} aria-hidden="true" />
        </button>

        <div className="position-relative fz-ta-search flex-grow-1" ref={searchRef}>
          <Search
            size={15}
            className="fz-ta-search-icon"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="Jump to module or search..."
            className="form-control form-control-sm fz-ta-search-input"
            aria-label="Jump to Theater Admin module"
          />

          {searchOpen && (
            <div className="fz-ta-search-menu shadow-sm">
              {filteredOptions.length === 0 ? (
                <div className="px-3 py-2 small fz-meta">No modules found</div>
              ) : (
                filteredOptions.map((item) => (
                  <button
                    key={item.route}
                    type="button"
                    className="fz-ta-search-item w-100 text-start"
                    onClick={() => handleJump(item.route)}
                  >
                    <span className="fw-medium small">{item.label}</span>
                    <span className="fz-xs">{item.section}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Theme Toggle, Notifications, Profile Dropdown */}
      <div className="d-flex align-items-center gap-2 flex-shrink-0">
        <ThemeToggle />

        <Link
          to="/theater-admin/notifications"
          className="fz-ta-icon-btn position-relative text-decoration-none"
          title="Notifications"
          aria-label="Notifications"
        >
          <Bell size={18} aria-hidden="true" />
          {unreadNotifications > 0 && (
            <span className="fz-ta-bell-dot">{unreadNotifications}</span>
          )}
        </Link>

        <div className="position-relative" ref={menuRef}>
          <button
            type="button"
            className="btn btn-sm d-inline-flex align-items-center gap-2 fz-ta-profile-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
          >
            <span className="fz-ta-avatar overflow-hidden">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="w-100 h-100 object-fit-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <User size={14} aria-hidden="true" />
              )}
            </span>
            <span className="d-none d-sm-inline fw-medium small text-truncate" style={{ maxWidth: "110px" }}>
              {displayName}
            </span>
            <ChevronDown size={14} className="d-none d-sm-inline" aria-hidden="true" />
          </button>

          {menuOpen && (
            <div className="fz-ta-dropdown shadow-sm" role="menu">
              <div className="px-3 py-2 border-bottom" style={{ borderColor: "var(--fz-border)" }}>
                <div className="fw-semibold small text-truncate">{displayName}</div>
                {email && <div className="fz-xs text-truncate">{email}</div>}
                <span className="fz-ta-role-pill mt-1 d-inline-block">{role}</span>
              </div>

              <div className="py-1">
                <Link
                  to="/theater-admin/profile"
                  className="fz-ta-dropdown-item"
                  onClick={() => setMenuOpen(false)}
                  role="menuitem"
                >
                  <Building2 size={15} aria-hidden="true" />
                  <span>Theatre Profile</span>
                </Link>
                <Link
                  to="/theater-admin/settings"
                  className="fz-ta-dropdown-item"
                  onClick={() => setMenuOpen(false)}
                  role="menuitem"
                >
                  <Settings size={15} aria-hidden="true" />
                  <span>Settings</span>
                </Link>
              </div>

              <div className="border-top py-1" style={{ borderColor: "var(--fz-border)" }}>
                <button
                  type="button"
                  className="fz-ta-dropdown-item is-danger w-100 text-start"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout?.();
                  }}
                  role="menuitem"
                >
                  <LogOut size={15} aria-hidden="true" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

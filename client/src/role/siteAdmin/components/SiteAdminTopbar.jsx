import { useEffect, useMemo, useRef, useState } from "react";
import {
  BadgeCheck,
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
} from "lucide-react";
import { Link, useNavigate } from "react-router";
import ThemeToggle from "../../../common/components/ThemeToggle";
import { getFlatSiteAdminNav } from "../config/siteAdminNav";
import useAuthStore from "../../../store/useAuthStore";

export default function SiteAdminTopbar({
  collapsed = false,
  onToggleCollapse,
  onOpenMobile,
  pendingApprovalsCount = 0,
  onLogout,
}) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const searchRef = useRef(null);
  const menuRef = useRef(null);

  const user = useAuthStore((state) => state.user);

  const navOptions = useMemo(() => getFlatSiteAdminNav(), []);

  const filteredOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return navOptions.slice(0, 6);
    return navOptions.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.parent.toLowerCase().includes(q)
    );
  }, [navOptions, searchQuery]);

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


  const adminUser = {
    name: user?.name || user?.fullName || "Site Admin",
    email: user?.email || "",
    role: user?.role || "site_admin",
    avatarUrl: user?.avatarUrl || user?.avatar || "",
  };

  const initials = (adminUser?.name || "SA")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleJump = (route) => {
    setSearchQuery("");
    setSearchOpen(false);
    navigate(route);
  };

  return (
    <header className="fz-sa-topbar fz-glass no-print d-flex align-items-center justify-content-between gap-2 px-3 px-md-4">
      {/* Left: toggles + module jump */ }
      <div className="d-flex align-items-center gap-2 flex-grow-1 min-w-0">
        <button
          type="button"
          className="fz-sa-icon-btn d-none d-lg-inline-flex"
          onClick={ onToggleCollapse }
          title={ collapsed ? "Expand Sidebar" : "Collapse Sidebar" }
          aria-label={ collapsed ? "Expand sidebar" : "Collapse sidebar" }
        >
          { collapsed ? (
            <PanelLeftOpen size={ 18 } aria-hidden="true" />
          ) : (
            <PanelLeftClose size={ 18 } aria-hidden="true" />
          ) }
        </button>

        <button
          type="button"
          className="fz-sa-icon-btn d-inline-flex d-lg-none"
          onClick={ onOpenMobile }
          aria-label="Open navigation"
        >
          <Menu size={ 20 } aria-hidden="true" />
        </button>

        <div className="position-relative fz-sa-search flex-grow-1" ref={ searchRef }>
          <Search
            size={ 15 }
            className="fz-sa-search-icon"
            aria-hidden="true"
          />
          <input
            type="search"
            value={ searchQuery }
            onFocus={ () => setSearchOpen(true) }
            onChange={ (e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            } }
            placeholder="Jump to module or search..."
            className="form-control form-control-sm fz-sa-search-input"
            aria-label="Jump to Site Admin module"
          />

          { searchOpen && (
            <div className="fz-sa-search-menu shadow-sm">
              { filteredOptions.length === 0 ? (
                <div className="px-3 py-2 small fz-meta">No modules found</div>
              ) : (
                filteredOptions.map((item) => (
                  <button
                    key={ item.route }
                    type="button"
                    className="fz-sa-search-item w-100 text-start"
                    onClick={ () => handleJump(item.route) }
                  >
                    <span className="fw-medium small">{ item.label }</span>
                    <span className="fz-xs">{ item.parent }</span>
                  </button>
                ))
              ) }
            </div>
          ) }
        </div>
      </div>

      {/* Right: theme toggle, approvals bell, profile dropdown */ }
      <div className="d-flex align-items-center gap-2 flex-shrink-0">
        <ThemeToggle />

        <Link
          to="/site-admin/approvals"
          className="fz-sa-icon-btn position-relative text-decoration-none"
          title="Pending Theatre Approvals"
          aria-label="Pending Theatre Approvals"
        >
          <Bell size={ 18 } aria-hidden="true" />
          { pendingApprovalsCount > 0 && (
            <span className="fz-sa-bell-dot">{ pendingApprovalsCount }</span>
          ) }
        </Link>

        <div className="position-relative" ref={ menuRef }>
          <button
            type="button"
            className="btn btn-sm d-inline-flex align-items-center gap-2 fz-sa-profile-btn"
            onClick={ () => setMenuOpen((prev) => !prev) }
            aria-expanded={ menuOpen }
            aria-haspopup="menu"
          >
            { adminUser.avatarUrl ? (
              <img
                src={ adminUser.avatarUrl }
                alt={ adminUser.name }
                className="fz-sa-avatar object-fit-cover"
              />
            ) : (
              <span className="fz-sa-avatar">{ initials }</span>
            ) }
            <span className="d-none d-sm-inline fw-medium small">
              { adminUser?.name || "Site Admin" }
            </span>
            <ChevronDown size={ 14 } className="d-none d-sm-inline" aria-hidden="true" />
          </button>

          { menuOpen && (
            <div className="fz-sa-dropdown shadow-sm" role="menu">
              <div className="px-3 py-2 border-bottom">
                <div className="fw-semibold small">{ adminUser?.name }</div>
                <div className="fz-xs">{ adminUser?.email }</div>
                <span className="fz-sa-role-pill mt-1 d-inline-block">
                  { adminUser?.role || "Site Admin" }
                </span>
              </div>

              <div className="py-1">
                <Link
                  to="/site-admin/settings"
                  className="fz-sa-dropdown-item"
                  onClick={ () => setMenuOpen(false) }
                  role="menuitem"
                >
                  <Settings size={ 15 } aria-hidden="true" />
                  <span>Profile & Settings</span>
                </Link>
                <Link
                  to="/site-admin/approvals"
                  className="fz-sa-dropdown-item"
                  onClick={ () => setMenuOpen(false) }
                  role="menuitem"
                >
                  <BadgeCheck size={ 15 } aria-hidden="true" />
                  <span>Pending Approvals ({ pendingApprovalsCount })</span>
                </Link>
              </div>

              <div className="border-top py-1">
                <button
                  type="button"
                  className="fz-sa-dropdown-item is-danger w-100 text-start"
                  onClick={ () => {
                    setMenuOpen(false);
                    onLogout?.();
                  } }
                  role="menuitem"
                >
                  <LogOut size={ 15 } aria-hidden="true" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          ) }
        </div>
      </div>
    </header>
  );
}

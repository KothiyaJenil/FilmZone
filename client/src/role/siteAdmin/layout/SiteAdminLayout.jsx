import { useState } from "react";
import { Outlet, useNavigate } from "react-router";
import { toast } from "react-toastify";
import SiteAdminSidebar from "../components/SiteAdminSidebar";
import SiteAdminTopbar from "../components/SiteAdminTopbar";
import "./siteAdminLayout.css";
import useAuthStore from "../../../store/useAuthStore";

export default function SiteAdminLayout({
  pendingApprovalsCount = 0,
}) {
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = async () => {
    try {
      await logout();
      toast.info("Signed out successfully.");
    } catch {
      toast.error("Logout failed. Please try again.");
    } finally {
      setMobileMenuOpen(false);
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="fz-sa-shell d-flex">
      <SiteAdminSidebar
        collapsed={ sidebarCollapsed }
        mobileOpen={ mobileMenuOpen }
        onCloseMobile={ () => setMobileMenuOpen(false) }
        pendingApprovalsCount={ pendingApprovalsCount }
        onLogout={ handleLogout }
      />

      <div className="fz-sa-main flex-grow-1 d-flex flex-column min-w-0">
        <SiteAdminTopbar
          collapsed={ sidebarCollapsed }
          onToggleCollapse={ () => setSidebarCollapsed((prev) => !prev) }
          onOpenMobile={ () => setMobileMenuOpen(true) }
          pendingApprovalsCount={ pendingApprovalsCount }
          onLogout={ handleLogout }
        />

        {/* Main Content Area — intentionally empty for now */ }
        <main className="fz-sa-content flex-grow-1 p-3 p-md-4 fz-page-enter">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

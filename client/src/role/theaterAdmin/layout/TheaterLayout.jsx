import { useState } from "react";
import { Outlet, useNavigate } from "react-router";
import { toast } from "react-toastify";
import TheaterSidebar from "../components/TheaterSidebar";
import TheaterTopbar from "../components/TheaterTopbar";
import TheaterFooter from "../components/TheaterFooter";
import useAuthStore from "../../../store/useAuthStore";
import "./theaterLayout.css";

export default function TheaterLayout({ unreadNotifications = 0 }) {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
    <div className="fz-ta-shell d-flex">
      <TheaterSidebar
        collapsed={ sidebarCollapsed }
        mobileOpen={ mobileMenuOpen }
        onCloseMobile={ () => setMobileMenuOpen(false) }
        unreadNotifications={ unreadNotifications }
        onLogout={ handleLogout }
      />

      <div className="fz-ta-main flex-grow-1 d-flex flex-column min-w-0">
        <TheaterTopbar
          collapsed={ sidebarCollapsed }
          onToggleCollapse={ () => setSidebarCollapsed((prev) => !prev) }
          onOpenMobile={ () => setMobileMenuOpen(true) }
          unreadNotifications={ unreadNotifications }
          onLogout={ handleLogout }
        />

        <main className="fz-ta-content flex-grow-1 p-3 p-md-4 fz-page-enter">
          <Outlet />
        </main>

        <TheaterFooter />
      </div>
    </div>
  );
}

import { ExternalLink, Film, LogOut, X } from "lucide-react";
import { Link, NavLink } from "react-router";
import { THEATER_ADMIN_NAV_ITEMS } from "../config/theaterAdminNav";

export default function TheaterSidebar({
  collapsed = false,
  mobileOpen = false,
  onCloseMobile,
  unreadNotifications = 0,
  onLogout,
}) {
  return (
    <>
      { mobileOpen && (
        <div
          className="fz-ta-backdrop d-lg-none"
          onClick={ onCloseMobile }
          aria-hidden="true"
        />
      ) }

      <aside
        className={ `fz-ta-sidebar no-print ${ collapsed ? "is-collapsed" : "" } ${ mobileOpen ? "is-mobile-open" : ""
          }` }
        aria-label="Theater Admin Navigation"
      >
        {/* Brand */ }
        <div className="fz-ta-brand d-flex align-items-center justify-content-between gap-2 px-3">
          <Link
            to="/theater-admin/dashboard"
            className="d-flex align-items-center gap-2 text-decoration-none min-w-0"
            onClick={ onCloseMobile }
          >
            <span className="fz-ta-brand-mark flex-shrink-0">
              <Film size={ 18 } aria-hidden="true" />
            </span>
            <span className="fz-ta-hide-collapsed d-flex flex-column lh-sm min-w-0">
              <span className="fw-bold fz-ta-brand-title text-truncate">
                FilmZone
              </span>
              <span className="fz-ta-brand-sub text-truncate">
                Theater Admin
              </span>
            </span>
          </Link>

          <button
            type="button"
            className="btn btn-sm p-1 d-lg-none fz-ta-icon-btn"
            onClick={ onCloseMobile }
            aria-label="Close navigation"
          >
            <X size={ 18 } aria-hidden="true" />
          </button>
        </div>

        {/* Navigation */ }
        <nav className="fz-ta-nav flex-grow-1 overflow-y-auto px-2 py-3">
          { THEATER_ADMIN_NAV_ITEMS.map((item, index) => {
            const prevSection =
              index > 0 ? THEATER_ADMIN_NAV_ITEMS[index - 1].section : "";
            const showSection = Boolean(
              item.section && item.section !== prevSection
            );
            const Icon = item.icon;
            const showBadge =
              item.badgeKey === "unreadNotifications" &&
              unreadNotifications > 0;

            return (
              <div key={ item.key }>
                { showSection && (
                  <div className="fz-ta-section-label fz-ta-hide-collapsed">
                    { item.section }
                  </div>
                ) }
                <NavLink
                  to={ item.route }
                  title={ item.label }
                  onClick={ onCloseMobile }
                  className={ ({ isActive }) =>
                    `fz-ta-nav-link ${ isActive ? "is-active" : "" }`
                  }
                >
                  <Icon size={ 18 } className="flex-shrink-0" aria-hidden="true" />
                  <span className="fz-ta-hide-collapsed flex-grow-1 text-truncate">
                    { item.label }
                  </span>
                  { showBadge && (
                    <span className="fz-ta-nav-badge fz-ta-hide-collapsed">
                      { unreadNotifications }
                    </span>
                  ) }
                </NavLink>
              </div>
            );
          }) }
        </nav>

        {/* Footer Actions */ }
        <div className="fz-ta-foot p-2 d-flex flex-column gap-2">
          <Link
            to="/"
            className="fz-ta-customer-link w-100"
            title="Customer Website"
            onClick={ onCloseMobile }
          >
            <ExternalLink size={ 16 } className="flex-shrink-0" aria-hidden="true" />
            <span className="fz-ta-hide-collapsed text-truncate">
              Customer Website
            </span>
          </Link>

          <button
            type="button"
            className="fz-ta-logout-btn w-100"
            onClick={ onLogout }
            title="Logout"
          >
            <LogOut size={ 17 } className="flex-shrink-0" aria-hidden="true" />
            <span className="fz-ta-hide-collapsed">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

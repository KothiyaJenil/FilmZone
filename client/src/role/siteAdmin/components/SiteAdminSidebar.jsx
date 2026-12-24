import { useState } from "react";
import { ChevronDown, Film, LogOut, X } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router";
import { SITE_ADMIN_NAV_ITEMS } from "../config/siteAdminNav";

export default function SiteAdminSidebar({
  collapsed = false,
  mobileOpen = false,
  onCloseMobile,
  pendingApprovalsCount = 0,
  onLogout,
}) {
  const { pathname } = useLocation();
  const [openGroups, setOpenGroups] = useState({});

  const toggleGroup = (key, currentlyOpen) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !currentlyOpen }));
  };

  return (
    <>
      { mobileOpen && (
        <div
          className="fz-sa-backdrop d-lg-none"
          onClick={ onCloseMobile }
          aria-hidden="true"
        />
      ) }

      <aside
        className={ `fz-sa-sidebar no-print ${ collapsed ? "is-collapsed" : "" } ${ mobileOpen ? "is-mobile-open" : ""
          }` }
        aria-label="Site Admin Navigation"
      >
        {/* Brand */ }
        <div className="fz-sa-brand d-flex align-items-center justify-content-between gap-2 px-3">
          <Link
            to="/site-admin/dashboard"
            className="d-flex align-items-center gap-2 text-decoration-none min-w-0"
            onClick={ onCloseMobile }
          >
            <span className="fz-sa-brand-mark flex-shrink-0">
              <Film size={ 18 } aria-hidden="true" />
            </span>
            <span className="fz-sa-hide-collapsed d-flex flex-column lh-sm min-w-0">
              <span className="fw-bold fz-sa-brand-title text-truncate">
                FilmZone
              </span>
              <span className="fz-sa-brand-sub text-truncate">Site Admin</span>
            </span>
          </Link>

          <button
            type="button"
            className="btn btn-sm p-1 d-lg-none fz-sa-icon-btn"
            onClick={ onCloseMobile }
            aria-label="Close navigation"
          >
            <X size={ 18 } aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Links */ }
        <nav className="fz-sa-nav flex-grow-1 overflow-y-auto px-2 py-3">
          { SITE_ADMIN_NAV_ITEMS.map((item, index) => {
            const prevSection =
              index > 0 ? SITE_ADMIN_NAV_ITEMS[index - 1].section : "";
            const showSection = Boolean(
              item.section && item.section !== prevSection
            );
            const Icon = item.icon;

            if (item.children?.length) {
              const hasActiveChild = item.children.some(
                (child) => pathname === child.route
              );
              const isOpen = Boolean(openGroups[item.key]) || hasActiveChild;

              return (
                <div key={ item.key }>
                  { showSection && (
                    <div className="fz-sa-section-label fz-sa-hide-collapsed">
                      { item.section }
                    </div>
                  ) }
                  <div className={ `fz-sa-nav-group ${ isOpen ? "is-open" : "" }` }>
                    <button
                      type="button"
                      className={ `fz-sa-nav-link w-100 ${ hasActiveChild ? "is-group-active" : ""
                        }` }
                      onClick={ () => toggleGroup(item.key, isOpen) }
                      title={ item.label }
                      aria-expanded={ isOpen }
                    >
                      <Icon
                        size={ 18 }
                        className="flex-shrink-0"
                        aria-hidden="true"
                      />
                      <span className="fz-sa-hide-collapsed flex-grow-1 text-start text-truncate">
                        { item.label }
                      </span>
                      <ChevronDown
                        size={ 15 }
                        className="fz-sa-caret fz-sa-hide-collapsed flex-shrink-0"
                        aria-hidden="true"
                      />
                    </button>

                    { isOpen && !collapsed && (
                      <div className="fz-sa-sublist">
                        { item.children.map((sub) => {
                          const SubIcon = sub.icon;
                          return (
                            <NavLink
                              key={ sub.key }
                              to={ sub.route }
                              onClick={ onCloseMobile }
                              className={ ({ isActive }) =>
                                `fz-sa-sublink ${ isActive ? "is-active" : "" }`
                              }
                            >
                              <SubIcon
                                size={ 15 }
                                className="flex-shrink-0"
                                aria-hidden="true"
                              />
                              <span className="text-truncate">{ sub.label }</span>
                            </NavLink>
                          );
                        }) }
                      </div>
                    ) }
                  </div>
                </div>
              );
            }

            const showBadge =
              item.badgeKey === "pendingApprovals" && pendingApprovalsCount > 0;

            return (
              <div key={ item.key }>
                { showSection && (
                  <div className="fz-sa-section-label fz-sa-hide-collapsed">
                    { item.section }
                  </div>
                ) }
                <NavLink
                  to={ item.route }
                  title={ item.label }
                  onClick={ onCloseMobile }
                  className={ ({ isActive }) =>
                    `fz-sa-nav-link ${ isActive ? "is-active" : "" }`
                  }
                >
                  <Icon
                    size={ 18 }
                    className="flex-shrink-0"
                    aria-hidden="true"
                  />
                  <span className="fz-sa-hide-collapsed flex-grow-1 text-truncate">
                    { item.label }
                  </span>
                  { showBadge && (
                    <span className="fz-sa-nav-badge fz-sa-hide-collapsed">
                      { pendingApprovalsCount }
                    </span>
                  ) }
                </NavLink>
              </div>
            );
          }) }
        </nav>

        {/* Footer / Logout */ }
        <div className="fz-sa-foot p-2">
          <button
            type="button"
            className="fz-sa-logout-btn w-100"
            onClick={ onLogout }
            title="Logout"
          >
            <LogOut size={ 17 } className="flex-shrink-0" aria-hidden="true" />
            <span className="fz-sa-hide-collapsed">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  ChevronDown,
  Film,
  Heart,
  LogOut,
  MapPin,
  Menu,
  Search,
  Ticket,
  User,
  X,
} from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router";
import { toast } from "react-toastify";
import ThemeToggle from "../../../common/components/ThemeToggle";
import { getCities } from "../../../service/cityService";
import { updateUserLocation } from "../../../service/profileService";
import useAuthStore from "../../../store/useAuthStore";
import {
  clearGuestCity,
  getGuestCity,
  setGuestCity,
} from "../../../utils/guestCity";
import CityPickerModal from "./CityPickerModal";
import "./moviegoerNavbar.css";

const NAV_LINKS = [
  { label: "Movies", to: "/movies" },
  { label: "Theatres", to: "/theatres" },
  { label: "Offers", to: "/offers" },
  { label: "My Tickets", to: "/my-tickets" },
];

function flattenCityList(stateGroups) {
  if (!Array.isArray(stateGroups)) return [];
  const result = [];

  stateGroups.forEach((stateDoc) => {
    const stateName = String(stateDoc?.name ?? "").trim();
    const list = Array.isArray(stateDoc?.cities) ? stateDoc.cities : [];
    list.forEach((cityDoc) => {
      const name = String(cityDoc?.name ?? "").trim();
      if (!name) return;
      result.push({
        id: cityDoc?._id ?? `${stateName}-${name}`,
        name,
        stateName,
      });
    });
  });

  return result.sort((a, b) => a.name.localeCompare(b.name));
}

export default function MoviegoerNavbar({
  selectedCity: controlledCity,
  cities: controlledCities,
  onSelectCity,
  unreadNotifications = 0,
  onLogout,
}) {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const storeLogout = useAuthStore((state) => state.logout);

  const [fetchedCities, setFetchedCities] = useState([]);
  const [citiesLoading, setCitiesLoading] = useState(
    !Array.isArray(controlledCities)
  );
  // Guest-only city persisted in localStorage (cleared automatically on login)
  const [guestCity, setGuestCityState] = useState(() => getGuestCity());

  const [searchQuery, setSearchQuery] = useState("");
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const userMenuRef = useRef(null);

  useEffect(() => {
    if (Array.isArray(controlledCities)) return undefined;
    let active = true;

    getCities()
      .then((data) => {
        if (active) setFetchedCities(flattenCityList(data));
      })
      .catch(() => {
        if (active) setFetchedCities([]);
      })
      .finally(() => {
        if (active) setCitiesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [controlledCities]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const cities = useMemo(() => {
    if (Array.isArray(controlledCities)) return controlledCities;
    return fetchedCities;
  }, [controlledCities, fetchedCities]);

  const isLoggedIn = Boolean(user);
  const selectedCity =
    controlledCity ??
    (isLoggedIn
      ? user?.moviegoerProfile?.location || user?.location || ""
      : guestCity);

  const displayName = user?.name || user?.fullName || "User";
  const firstName = displayName.split(" ")[0];
  const avatarUrl =
    user?.avatarUrl || user?.avatar || user?.profileImage || user?.picture || "";

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setMobileMenuOpen(false);
    navigate(q ? `/movies?q=${encodeURIComponent(q)}` : "/movies");
  };

  const handleLogoutClick = () => {
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    if (onLogout) {
      onLogout();
    } else if (storeLogout) {
      storeLogout();
      navigate("/login");
    }
  };

  const handleCityPick = async (cityName) => {
    setCityModalOpen(false);

    if (isLoggedIn) {
      try {
        await updateUserLocation(cityName);
        clearGuestCity();

        setUser({
          ...user,
          location: cityName,
          moviegoerProfile: {
            ...(user?.moviegoerProfile || {}),
            location: cityName,
          },
        });

        toast.success(`City changed to ${cityName}.`);
      } catch (err) {
        toast.error(
          err?.response?.data?.message ||
            err?.message ||
            "Could not update city."
        );
      }
    } else {
      setGuestCity(cityName);
      setGuestCityState(cityName);
    }

    onSelectCity?.(cityName);
  };

  return (
    <>
      <header className="fz-header fz-glass no-print">
        <div className="container-xl fz-header-inner d-flex align-items-center justify-content-between gap-2 gap-xl-3">
          {/* Left: Logo + City Modal Trigger */}
          <div className="d-flex align-items-center gap-2 gap-md-3 min-w-0">
            <Link
              to="/"
              className="fz-logo text-decoration-none d-inline-flex align-items-center gap-2 flex-shrink-0"
              onClick={() => setMobileMenuOpen(false)}
            >
              <span className="fz-logo-mark" aria-hidden="true">
                <Film size={18} />
                <span className="fz-logo-dot" />
              </span>
              <span className="fw-bold fz-logo-text">
                Film<span className="fz-logo-accent">Zone</span>
              </span>
            </Link>

            <button
              type="button"
              className="fz-city-btn d-none d-sm-inline-flex"
              onClick={() => setCityModalOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={cityModalOpen}
            >
              <MapPin
                size={15}
                className="fz-city-pin flex-shrink-0"
                aria-hidden="true"
              />
              <span
                className="text-truncate text-capitalize"
                style={{ maxWidth: "110px" }}
              >
                {selectedCity || "Select City"}
              </span>
              <ChevronDown
                size={14}
                className="flex-shrink-0"
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Center: Primary Navigation (lg+) */}
          <nav
            className="d-none d-lg-flex align-items-center gap-1"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `fz-nav-link ${isActive ? "is-active" : ""}`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Search Bar (xl+) */}
          <form
            onSubmit={handleSearchSubmit}
            className="fz-search-bar d-none d-xl-block flex-grow-1"
            role="search"
          >
            <Search size={15} className="fz-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search movies, theatres..."
              className="form-control form-control-sm fz-search-input"
              aria-label="Search movies or theatres"
            />
          </form>

          {/* Right: Actions */}
          <div className="d-flex align-items-center gap-1 gap-sm-2 flex-shrink-0">
            <ThemeToggle />

            <Link
              to="/movies"
              className="fz-nav-icon-btn d-inline-flex d-xl-none"
              title="Search Movies"
              aria-label="Search Movies"
            >
              <Search size={18} aria-hidden="true" />
            </Link>

            <Link
              to="/wishlist"
              className="fz-nav-icon-btn d-none d-sm-inline-flex"
              title="Wishlist"
              aria-label="Wishlist"
            >
              <Heart size={18} aria-hidden="true" />
            </Link>

            <Link
              to="/notifications"
              className="fz-nav-icon-btn position-relative d-none d-sm-inline-flex"
              title="Notifications"
              aria-label="Notifications"
            >
              <Bell size={18} aria-hidden="true" />
              {unreadNotifications > 0 && (
                <span className="fz-notif-dot" aria-hidden="true" />
              )}
            </Link>

            {/* Auth / User Menu */}
            {isLoggedIn ? (
              <div className="position-relative" ref={userMenuRef}>
                <button
                  type="button"
                  className="fz-user-btn"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  aria-expanded={userMenuOpen}
                  aria-haspopup="menu"
                >
                  <span className="fz-user-avatar overflow-hidden">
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
                  <span
                    className="d-none d-md-inline small fw-semibold text-truncate"
                    style={{ maxWidth: "90px" }}
                  >
                    {firstName}
                  </span>
                  <ChevronDown
                    size={14}
                    className="d-none d-md-inline"
                    aria-hidden="true"
                  />
                </button>

                {userMenuOpen && (
                  <div className="fz-nav-dropdown is-end shadow-sm" role="menu">
                    <div
                      className="px-3 py-2 border-bottom"
                      style={{ borderColor: "var(--fz-border)" }}
                    >
                      <div className="fw-semibold small text-truncate">
                        {displayName}
                      </div>
                      {user?.email && (
                        <div className="fz-xs text-truncate">{user.email}</div>
                      )}
                    </div>
                    <Link
                      to="/my-tickets"
                      className="fz-nav-dropdown-item"
                      onClick={() => setUserMenuOpen(false)}
                      role="menuitem"
                    >
                      <Ticket size={15} aria-hidden="true" />
                      <span>My Tickets</span>
                    </Link>
                    <Link
                      to="/wishlist"
                      className="fz-nav-dropdown-item"
                      onClick={() => setUserMenuOpen(false)}
                      role="menuitem"
                    >
                      <Heart size={15} aria-hidden="true" />
                      <span>Wishlist</span>
                    </Link>
                    <Link
                      to="/profile"
                      className="fz-nav-dropdown-item"
                      onClick={() => setUserMenuOpen(false)}
                      role="menuitem"
                    >
                      <User size={15} aria-hidden="true" />
                      <span>Profile</span>
                    </Link>
                    <div
                      className="border-top"
                      style={{ borderColor: "var(--fz-border)" }}
                    >
                      <button
                        type="button"
                        className="fz-nav-dropdown-item is-danger w-100 text-start"
                        onClick={handleLogoutClick}
                        role="menuitem"
                      >
                        <LogOut size={15} aria-hidden="true" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="fz-btn-primary fz-btn-sm d-none d-sm-inline-flex"
              >
                <User size={15} aria-hidden="true" />
                <span>Sign In</span>
              </Link>
            )}

            {/* Mobile Hamburger (< lg) */}
            <button
              type="button"
              className="fz-nav-icon-btn d-inline-flex d-lg-none"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {mobileMenuOpen ? (
                <X size={20} aria-hidden="true" />
              ) : (
                <Menu size={20} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Mobile Drawer Panel (< lg) */}
        {mobileMenuOpen && (
          <div className="fz-mobile-menu d-lg-none border-top fz-slide-up">
            <div className="container-xl py-3 d-flex flex-column gap-3">
              <form
                onSubmit={handleSearchSubmit}
                className="position-relative"
                role="search"
              >
                <Search size={15} className="fz-search-icon" aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search movies, theatres..."
                  className="form-control fz-search-input"
                  aria-label="Search movies or theatres"
                />
              </form>

              <button
                type="button"
                className="fz-city-btn w-100 justify-content-between d-sm-none"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setCityModalOpen(true);
                }}
              >
                <span className="d-inline-flex align-items-center gap-2 min-w-0">
                  <MapPin
                    size={15}
                    className="fz-city-pin flex-shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-truncate text-capitalize">
                    {selectedCity || "Select City"}
                  </span>
                </span>
                <ChevronDown size={14} className="flex-shrink-0" aria-hidden="true" />
              </button>

              <nav
                className="d-flex flex-column gap-1"
                aria-label="Mobile navigation"
              >
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `fz-nav-link ${isActive ? "is-active" : ""}`
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
                <NavLink
                  to="/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `fz-nav-link d-sm-none ${isActive ? "is-active" : ""}`
                  }
                >
                  <Heart size={16} aria-hidden="true" />
                  <span>Wishlist</span>
                </NavLink>
                <NavLink
                  to="/notifications"
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `fz-nav-link d-sm-none ${isActive ? "is-active" : ""}`
                  }
                >
                  <Bell size={16} aria-hidden="true" />
                  <span>Notifications</span>
                  {unreadNotifications > 0 && (
                    <span className="fz-mobile-badge ms-auto">
                      {unreadNotifications}
                    </span>
                  )}
                </NavLink>
              </nav>

              {!isLoggedIn && (
                <Link
                  to="/login"
                  className="fz-btn-primary w-100 d-sm-none"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <User size={16} aria-hidden="true" />
                  <span>Sign In</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <CityPickerModal
        key={cityModalOpen ? "city-modal-open" : "city-modal-closed"}
        open={cityModalOpen}
        cities={cities}
        loading={citiesLoading}
        selectedCity={selectedCity}
        onSelect={handleCityPick}
        onClose={() => setCityModalOpen(false)}
      />
    </>
  );
}

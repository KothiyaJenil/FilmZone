import { useState, useEffect } from "react";
import { Link, NavLink } from "react-router";
import {
  Film,
  MapPin,
  ChevronDown,
  Search,
  Sun,
  Moon,
  Heart,
  Bell,
  User,
} from "lucide-react";
import useAuthStore from "../../../store/useAuthStore";
import "./moviegoerNavbar.css"


export default function MoviegoerNavbar({
  selectedCity = "Mumbai",
  onOpenCityPicker,
  unreadNotifs = 0,
}) {
  const user = useAuthStore((state) => state.user);
  const [searchQuery, setSearchQuery] = useState("");
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("fz_theme") === "dark" ? "dark" : "light";
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("fz_theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <header className="fz-header">
      <div className="fz-container fz-header-inner">
        <div className="d-flex items-center gap-4">
          <Link to="/" className="fz-logo" aria-label="Film Zone Home">
            <span className="fz-logo-mark">
              <Film size={ 19 } />
              <span className="fz-logo-dot" />
            </span>
            <span style={ { display: "flex", flexDirection: "column", lineHeight: 1.1 } }>
              <span>
                FILM <span style={ { color: "var(--fz-purple)" } }>ZONE</span>
              </span>
            </span>
          </Link>

          <button
            type="button"
            className="fz-city-btn"
            onClick={ onOpenCityPicker }
          >
            <span style={ { color: "var(--fz-purple)", display: "inline-flex" } }>
              <MapPin size={ 15 } />
            </span>
            <span>{ selectedCity }</span>
            <ChevronDown size={ 14 } />
          </button>
        </div>

        <nav className="fz-nav" aria-label="Primary navigation">
          <NavLink
            to="/movies"
            className={ ({ isActive }) => `fz-nav-link ${ isActive ? "is-active" : "" }` }
          >
            Movies
          </NavLink>
          <NavLink
            to="/theaters"
            className={ ({ isActive }) => `fz-nav-link ${ isActive ? "is-active" : "" }` }
          >
            Theatres
          </NavLink>
          <NavLink
            to="/offers"
            className={ ({ isActive }) => `fz-nav-link ${ isActive ? "is-active" : "" }` }
          >
            Offers
          </NavLink>
          <NavLink
            to="/my-bookings"
            className={ ({ isActive }) => `fz-nav-link ${ isActive ? "is-active" : "" }` }
          >
            My Tickets
          </NavLink>
        </nav>

        <div className="fz-search-bar">
          <span className="fz-search-icon">
            <Search size={ 15 } />
          </span>
          <input
            type="search"
            value={ searchQuery }
            onChange={ (e) => setSearchQuery(e.target.value) }
            placeholder="Search movies, theatres..."
            autoComplete="off"
          />
        </div>

        <div className="fz-header-actions">
          <button
            type="button"
            className="fz-btn fz-btn-ghost fz-btn-icon"
            onClick={ toggleTheme }
            title="Toggle Dark / Light Theme"
            aria-label="Toggle Dark / Light Theme"
          >
            { theme === "dark" ? <Sun size={ 18 } /> : <Moon size={ 18 } /> }
          </button>

          <Link
            to="/movies"
            className="fz-btn fz-btn-ghost fz-btn-icon fz-mobile-search-btn"
            title="Search Movies"
            aria-label="Search Movies"
          >
            <Search size={ 18 } />
          </Link>

          <Link
            to="/wishlist"
            className="fz-btn fz-btn-ghost fz-btn-icon"
            title="Wishlist"
            aria-label="Wishlist"
          >
            <Heart size={ 18 } />
          </Link>

          <Link
            to="/notifications"
            className="fz-btn fz-btn-ghost fz-btn-icon"
            style={ { position: "relative" } }
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell size={ 18 } />
            { unreadNotifs > 0 && <span className="fz-notif-dot" /> }
          </Link>

          { user ? (
            <Link to="/profile" className="fz-btn fz-btn-secondary fz-btn-sm">
              <span
                style={ {
                  width: 22,
                  height: 22,
                  borderRadius: 6,
                  background: "var(--fz-purple-soft)",
                  color: "var(--fz-purple)",
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 700,
                  fontSize: 11,
                } }
              >
                { user.name?.[0]?.toUpperCase() || "U" }
              </span>
              <span>{ user.name?.split(" ")[0] || "Account" }</span>
              <ChevronDown size={ 14 } />
            </Link>
          ) : (
            <Link to="/login" className="fz-btn fz-btn-primary fz-btn-sm">
              <User size={ 14 } /> Sign In
            </Link>
          ) }
        </div>
      </div>
    </header>
  );
}

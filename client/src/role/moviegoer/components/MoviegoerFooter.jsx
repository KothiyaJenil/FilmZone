import { Link, NavLink } from "react-router";
import {
  Film,
  Globe,
  Share2,
  MessageSquare,
  Home,
  Building2,
  Ticket,
  User,
} from "lucide-react";
import "./MoviegoerFooter.css"

export default function MoviegoerFooter() {
  return (
    <>
      <footer className="fz-footer">
        <div className="fz-container">
          <div className="fz-footer-grid">
            <div>
              <Link to="/" className="fz-logo" aria-label="Film Zone Home">
                <span className="fz-logo-mark">
                  <Film size={19} />
                  <span className="fz-logo-dot" />
                </span>
                <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.1 }}>
                  <span>
                    FILM <span style={{ color: "var(--fz-purple)" }}>ZONE</span>
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      letterSpacing: "0.06em",
                      color: "var(--fz-text-secondary)",
                      textTransform: "uppercase",
                    }}
                  >
                    Multi-Theatre Cinema Booking
                  </span>
                </span>
              </Link>

              <p className="fz-meta mt-3" style={{ maxWidth: 340 }}>
                Discover movies, compare multi-theatre showtimes, pick your favorite seats with live layouts, and enjoy instant QR admission across India.
              </p>

              <div className="d-flex gap-2 mt-4">
                <Link to="/help" className="fz-btn fz-btn-secondary fz-btn-icon" aria-label="Globe">
                  <Globe size={16} />
                </Link>
                <Link to="/help" className="fz-btn fz-btn-secondary fz-btn-icon" aria-label="Share">
                  <Share2 size={16} />
                </Link>
                <Link to="/help" className="fz-btn fz-btn-secondary fz-btn-icon" aria-label="Support">
                  <MessageSquare size={16} />
                </Link>
              </div>
            </div>

            <div>
              <h4 className="fz-h3 mb-3" style={{ fontSize: 14 }}>Explore</h4>
              <ul className="fz-footer-links">
                <li><Link to="/">About Film Zone</Link></li>
                <li><Link to="/movies">Movies</Link></li>
                <li><Link to="/theaters">Theatres</Link></li>
                <li><Link to="/offers">Offers &amp; Coupons</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="fz-h3 mb-3" style={{ fontSize: 14 }}>Account</h4>
              <ul className="fz-footer-links">
                <li><Link to="/my-bookings">My Tickets</Link></li>
                <li><Link to="/booking-history">Booking History</Link></li>
                <li><Link to="/wishlist">Wishlist &amp; Favorites</Link></li>
                <li><Link to="/profile">Profile &amp; Settings</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="fz-h3 mb-3" style={{ fontSize: 14 }}>Support &amp; Partners</h4>
              <ul className="fz-footer-links">
                <li><Link to="/help">Help &amp; Support</Link></li>
                <li><Link to="/help">Terms of Service</Link></li>
                <li><Link to="/help">Privacy Policy</Link></li>
                <li>
                  <Link
                    to="/theater-admin/dashboard"
                    style={{ color: "var(--fz-purple)", fontWeight: 600 }}
                  >
                    Theatre Admin Portal
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div
            className="d-flex justify-between items-center flex-wrap gap-3"
            style={{ paddingTop: 20, borderTop: "1px solid var(--fz-border)" }}
          >
            <span className="fz-xs">© 2026 Film Zone Technologies Pvt. Ltd. All rights reserved.</span>
            <span className="fz-xs">Contact: support@filmzone.in · +91 22 4890 0000</span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav className="fz-mobile-nav" aria-label="Mobile navigation">
        <NavLink to="/" end className={({ isActive }) => `fz-mobile-nav-item ${isActive ? "is-active" : ""}`}>
          <Home size={19} />
          <span>Home</span>
        </NavLink>
        <NavLink to="/movies" className={({ isActive }) => `fz-mobile-nav-item ${isActive ? "is-active" : ""}`}>
          <Film size={19} />
          <span>Movies</span>
        </NavLink>
        <NavLink to="/theaters" className={({ isActive }) => `fz-mobile-nav-item ${isActive ? "is-active" : ""}`}>
          <Building2 size={19} />
          <span>Theatres</span>
        </NavLink>
        <NavLink to="/my-bookings" className={({ isActive }) => `fz-mobile-nav-item ${isActive ? "is-active" : ""}`}>
          <Ticket size={19} />
          <span>Tickets</span>
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => `fz-mobile-nav-item ${isActive ? "is-active" : ""}`}>
          <User size={19} />
          <span>Profile</span>
        </NavLink>
      </nav>
    </>
  );
}

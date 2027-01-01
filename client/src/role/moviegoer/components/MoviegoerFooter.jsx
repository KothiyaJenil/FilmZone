import { Film, Globe, MessageSquare, Share2 } from "lucide-react";
import { Link } from "react-router";
import "./moviegoerFooter.css";

export default function MoviegoerFooter() {
  return (
    <footer className="fz-footer no-print">
      <div className="container-xl">
        <div className="row g-4 pb-4">
          {/* Brand Column */ }
          <div className="col-12 col-lg-4">
            <Link
              to="/"
              className="d-inline-flex align-items-center gap-2 text-decoration-none"
            >
              <span className="fz-logo-mark" aria-hidden="true">
                <Film size={ 18 } />
                <span className="fz-logo-dot" />
              </span>
              <span className="d-flex flex-column lh-sm">
                <span className="fw-bold fz-footer-brand">
                  Film<span className="fz-footer-accent">Zone</span>
                </span>
                <span className="fz-xs">Multi-Theatre Cinema Booking</span>
              </span>
            </Link>

            <p className="fz-meta mt-3 mb-0" style={ { maxWidth: "340px" } }>
              Discover movies, compare multi-theatre showtimes, pick your
              favorite seats with live layouts, and enjoy instant QR admission
              across India.
            </p>

            <div className="d-flex align-items-center gap-2 mt-3">
              <Link
                to="/help"
                className="fz-footer-social-btn"
                aria-label="Website"
              >
                <Globe size={ 16 } aria-hidden="true" />
              </Link>
              <Link
                to="/help"
                className="fz-footer-social-btn"
                aria-label="Share"
              >
                <Share2 size={ 16 } aria-hidden="true" />
              </Link>
              <Link
                to="/help"
                className="fz-footer-social-btn"
                aria-label="Support"
              >
                <MessageSquare size={ 16 } aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Explore */ }
          <div className="col-6 col-md-4 col-lg-2 offset-lg-1">
            <h4 className="fz-footer-heading mb-3">Explore</h4>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
              <li>
                <Link to="/about" className="fz-footer-link">
                  About FilmZone
                </Link>
              </li>
              <li>
                <Link to="/movies" className="fz-footer-link">
                  Movies
                </Link>
              </li>
              <li>
                <Link to="/theatres" className="fz-footer-link">
                  Theatres
                </Link>
              </li>
              <li>
                <Link to="/offers" className="fz-footer-link">
                  Offers &amp; Coupons
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */ }
          <div className="col-6 col-md-4 col-lg-2">
            <h4 className="fz-footer-heading mb-3">Account</h4>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
              <li>
                <Link to="/my-tickets" className="fz-footer-link">
                  My Tickets
                </Link>
              </li>
              <li>
                <Link to="/booking-history" className="fz-footer-link">
                  Booking History
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="fz-footer-link">
                  Wishlist &amp; Favorites
                </Link>
              </li>
              <li>
                <Link to="/profile" className="fz-footer-link">
                  Profile &amp; Settings
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Partners */ }
          <div className="col-12 col-md-4 col-lg-3">
            <h4 className="fz-footer-heading mb-3">Support &amp; Partners</h4>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
              <li>
                <Link to="/help" className="fz-footer-link">
                  Help &amp; Support
                </Link>
              </li>
              <li>
                <Link to="/help" className="fz-footer-link">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/help" className="fz-footer-link">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/register-theater" className="fz-footer-link">
                  Join as a Theatre Partner
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */ }
        <div
          className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 pt-3 border-top"
          style={ { borderColor: "var(--fz-border)" } }
        >
          <span className="fz-xs">
            © 2026 FilmZone Technologies Pvt. Ltd. All rights reserved.
          </span>
          <span className="fz-xs">
            Contact: support@filmzone.in · +91 22 4890 0000
          </span>
        </div>
      </div>
    </footer>
  );
}

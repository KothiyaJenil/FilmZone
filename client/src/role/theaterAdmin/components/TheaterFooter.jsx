import { Link } from "react-router";

export default function TheaterFooter() {
  return (
    <footer className="fz-ta-footer no-print px-3 px-md-4 py-3">
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2">
        <span className="fz-xs">
          © 2026 FilmZone Theater Admin Portal. All rights reserved.
        </span>

        <div className="d-flex align-items-center gap-3">
          <Link to="/theater-admin/settings" className="fz-xs fz-ta-footer-link">
            Settings
          </Link>
          <Link to="/" className="fz-xs fz-ta-footer-link">
            Customer Site
          </Link>
        </div>
      </div>
    </footer>
  );
}

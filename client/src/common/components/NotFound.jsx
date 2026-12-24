import { useRef, useEffect } from "react";
import { Link } from "react-router";
import { Home, Ticket, Clapperboard, ArrowLeft } from "lucide-react";
import useAuthStore, { ROLE_HOME } from "../../store/useAuthStore";
import "./notFound.css";

export function NotFound() {
  const user = useAuthStore((state) => state.user);
  const homeRoute = user ? ROLE_HOME[user.role] || "/" : "/";
  const homeLabel =
    user?.role === "THEATER_ADMIN" || user?.role === "SITE_ADMIN"
      ? "Back to Dashboard"
      : "Back to Film Zone Home";

  const zoneRef = useRef(null);
  const stageRef = useRef(null);
  const rafRef = useRef(null);


  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerMove = (e) => {
    const zone = zoneRef.current;
    const stage = stageRef.current;
    if (!zone || !stage) return;

    const reduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const rect = zone.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const targetY = nx * 18;
    const targetX = -ny * 14;

    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        if (!stageRef.current) return;
        stageRef.current.style.animation = "none";
        stageRef.current.style.transform = `rotateX(${ targetX.toFixed(2) }deg) rotateY(${ targetY.toFixed(2) }deg) translateY(-4px)`;
      });
    }
  };

  const handlePointerLeave = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (stageRef.current) {
      stageRef.current.style.transform = "";
      stageRef.current.style.animation = "";
    }
  };

  return (
    <main className="fz-container fz-page">
      <section className="fz-404-wrap" aria-labelledby="fz-404-heading">
        <div
          className="fz-404-stage-outer"
          ref={ zoneRef }
          onPointerMove={ handlePointerMove }
          onPointerLeave={ handlePointerLeave }
        >
          <div className="fz-404-ambient" aria-hidden="true" />

          <div className="fz-404-stage" ref={ stageRef }>
            <div className="fz-404-card-3d">
              <div className="fz-404-strip is-top" aria-hidden="true" />
              <div className="fz-404-strip is-bottom" aria-hidden="true" />

              {/* Floating 3D Cinema Badges */ }
              <div className="fz-404-floater is-ticket" aria-hidden="true">
                <Ticket size={ 15 } />
                <span>Seat Not Found</span>
              </div>

              <div className="fz-404-floater is-seat" aria-hidden="true">
                <span>&#9733;</span>
                <span>Screen 404</span>
              </div>

              <div className="fz-404-floater is-clapper" aria-hidden="true">
                <Clapperboard size={ 15 } />
                <span>Cut! Take 404</span>
              </div>

              {/* 3D Extruded 4-0-4 with Spinning Film Reel */ }
              <div className="fz-404-digits" aria-label="404">
                <span className="fz-404-digit" data-digit="4">4</span>
                <div className="fz-404-reel-wrap" aria-hidden="true">
                  <div className="fz-404-reel">
                    <span className="fz-404-reel-hole h1" />
                    <span className="fz-404-reel-hole h2" />
                    <span className="fz-404-reel-hole h3" />
                    <span className="fz-404-reel-hole h4" />
                    <span className="fz-404-reel-hub" />
                  </div>
                </div>
                <span className="fz-404-digit" data-digit="4">4</span>
              </div>

              <p
                className="fz-xs"
                style={ {
                  margin: "14px 0 0",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  fontWeight: 700,
                  color: "var(--fz-purple)",
                  transform: "translateZ(24px)",
                } }
              >
                Error 404 &bull; Reel Missing
              </p>
            </div>
          </div>
        </div>

        <div className="fz-404-copy">
          <h1 id="fz-404-heading" className="fz-h1">
            This Scene Didn&apos;t Make the Final Cut
          </h1>
          <p className="fz-body mt-2" style={ { color: "var(--fz-text-secondary)" } }>
            The page or showtime you&apos;re looking for has moved, expired, or never existed in this projection room.
          </p>

          <div className="d-flex flex-wrap justify-content-center gap-3 mt-5">
            <Link to={ homeRoute } replace className="fz-btn fz-btn-primary fz-btn-lg">
              <Home size={ 17 } />
              { homeLabel }
            </Link>

            <Link
              // to={ () => navigate(-1) }
              to={ -1 }
              className="fz-btn fz-btn-outline-purple fz-btn-lg"
              replace
            >
              <ArrowLeft size={ 17 } />
              Go Back
            </Link>
          </div>

          <div className="fz-404-pill-row" aria-label="Quick destinations">
            <Link to="/theaters" className="fz-404-pill">Theatres Near You</Link>
            <Link to="/offers" className="fz-404-pill">Offers &amp; Coupons</Link>
            <Link to="/my-bookings" className="fz-404-pill">My Tickets</Link>
            <Link to="/help" className="fz-404-pill">Help &amp; Support</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default NotFound;

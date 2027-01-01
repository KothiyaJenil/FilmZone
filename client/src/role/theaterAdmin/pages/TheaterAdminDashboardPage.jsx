import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  Armchair,
  ArrowRight,
  Calendar,
  CalendarPlus,
  Clock,
  Film,
  Grid2x2,
  MapPin,
  Monitor,
} from "lucide-react";
import Loader from "../../../common/components/Loader";
import { getTheaterAdminDashboard } from "../../../service/dashboardService";

export default function TheaterAdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getTheaterAdminDashboard()
      .then((res) => {
        if (!active) return;
        setData(res?.data ?? null);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err?.response?.data?.message ||
          err?.message ||
          "Failed to load theater dashboard."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="fz-surface overflow-hidden">
        <Loader
          fullScreen={ false }
          message="Loading Theatre Admin dashboard..."
          tip=""
        />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="fz-surface p-5 text-center">
        <p className="fz-alert-error-text fw-semibold mb-0">
          { error || "Could not load dashboard data." }
        </p>
      </div>
    );
  }

  const { theater, stats, screens = [], todayShows = [] } = data;

  const kpiCards = [
    {
      label: "Configured Screens",
      value: `${ stats.configuredScreens } / ${ stats.registeredScreens }`,
      sub: `${ stats.screensWithLayout } with seat layout designed`,
      icon: Monitor,
      bg: "var(--fz-purple-soft)",
      color: "var(--fz-purple)",
    },
    {
      label: "Bookable Seats",
      value: stats.totalBookableSeats,
      sub: "Total active seats across screens",
      icon: Armchair,
      bg: "var(--fz-success-soft)",
      color: "var(--fz-success)",
    },
    {
      label: "Added Movies",
      value: stats.addedMoviesCount,
      sub: "Movies in your theatre library",
      icon: Film,
      bg: "var(--fz-yellow-soft)",
      color: "var(--fz-yellow-ink)",
    },
    {
      label: "Shows This Week",
      value: stats.weekShowsCount,
      sub: `${ stats.todayShowsCount } today · Next week ${ stats.canScheduleNextWeek ? "OPEN" : "opens Fri/Sat"
        }`,
      icon: Calendar,
      bg: "var(--fz-purple-soft)",
      color: "var(--fz-purple)",
    },
  ];

  return (
    <div className="fz-page-enter">
      {/* Header */ }
      <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 mb-4">
        <div>
          <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
            <h1 className="fz-h2 mb-0">{ theater.theatreName }</h1>
            <span
              className="badge rounded-pill px-2 py-1 text-capitalize"
              style={ {
                backgroundColor:
                  theater.status === "approved"
                    ? "var(--fz-success-soft)"
                    : "var(--fz-yellow-soft)",
                color:
                  theater.status === "approved"
                    ? "var(--fz-success)"
                    : "var(--fz-yellow-ink)",
              } }
            >
              { theater.status }
            </span>
          </div>
          <p className="fz-meta mb-0 d-inline-flex align-items-center gap-1">
            <MapPin size={ 14 } aria-hidden="true" />
            <span>
              { theater.city }, { theater.state }
            </span>
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <Link
            to="/theater-admin/movies"
            className="fz-btn-outline-purple fz-btn-sm text-decoration-none"
          >
            <Film size={ 15 } aria-hidden="true" />
            <span>Movies Library</span>
          </Link>
          <Link
            to="/theater-admin/shows"
            className="fz-btn-primary fz-btn-sm text-decoration-none"
          >
            <CalendarPlus size={ 15 } aria-hidden="true" />
            <span>Manage Shows</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */ }
      <div className="row g-3 mb-4">
        { kpiCards.map(({ label, value, sub, icon: Icon, bg, color }) => (
          <div key={ label } className="col-12 col-sm-6 col-xl-3">
            <div className="fz-surface h-100 p-3 p-md-4 d-flex flex-column gap-2">
              <div className="d-flex align-items-center justify-content-between">
                <span className="fz-xs fw-semibold text-uppercase">
                  { label }
                </span>
                <span
                  className="rounded-3 d-inline-flex align-items-center justify-content-center"
                  style={ { width: "36px", height: "36px", backgroundColor: bg, color } }
                >
                  <Icon size={ 18 } aria-hidden="true" />
                </span>
              </div>
              <div className="h3 fw-bold mb-0 tabular-nums">{ value }</div>
              <div className="fz-xs">{ sub }</div>
            </div>
          </div>
        )) }
      </div>

      {/* Bottom 2-Column Panels */ }
      <div className="row g-3">
        {/* Today's Shows */ }
        <div className="col-12 col-xl-7">
          <div className="fz-surface h-100 p-3 p-md-4">
            <div
              className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom"
              style={ { borderColor: "var(--fz-border)" } }
            >
              <div>
                <h2 className="h6 fw-bold mb-0">Today&apos;s Shows</h2>
                <div className="fz-xs">{ stats.today }</div>
              </div>
              <Link
                to="/theater-admin/shows"
                className="fz-btn-ghost fz-btn-sm text-decoration-none"
                style={ { color: "var(--fz-purple)" } }
              >
                <span>Weekly Schedule</span>
                <ArrowRight size={ 14 } aria-hidden="true" />
              </Link>
            </div>

            { todayShows.length === 0 ? (
              <div className="text-center py-4 fz-meta">
                No shows scheduled for today.
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                { todayShows.map((show) => (
                  <div
                    key={ show._id }
                    className="p-3 rounded-3 border d-flex flex-wrap align-items-center justify-content-between gap-2"
                    style={ {
                      backgroundColor: "var(--fz-surface-alt)",
                      borderColor: "var(--fz-border)",
                    } }
                  >
                    <div className="min-w-0">
                      <div className="small fw-semibold text-truncate">
                        { show.movie?.title || "Movie" }
                      </div>
                      <div className="fz-xs d-flex flex-wrap align-items-center gap-2">
                        <span className="d-inline-flex align-items-center gap-1">
                          <Clock size={ 11 } aria-hidden="true" />
                          { show.startTime }–{ show.endTime }
                        </span>
                        <span>·</span>
                        <span>{ show.screen?.name }</span>
                        <span>·</span>
                        <span>
                          { show.language } · { show.format }
                        </span>
                      </div>
                    </div>
                  </div>
                )) }
              </div>
            ) }
          </div>
        </div>

        {/* Screens Overview */ }
        <div className="col-12 col-xl-5">
          <div className="fz-surface h-100 p-3 p-md-4">
            <div
              className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom"
              style={ { borderColor: "var(--fz-border)" } }
            >
              <div>
                <h2 className="h6 fw-bold mb-0">Screens Overview</h2>
                <div className="fz-xs">Quick access to seat layouts</div>
              </div>
              <Link
                to="/theater-admin/screens"
                className="fz-btn-ghost fz-btn-sm text-decoration-none"
                style={ { color: "var(--fz-purple)" } }
              >
                <span>Manage</span>
                <ArrowRight size={ 14 } aria-hidden="true" />
              </Link>
            </div>

            { screens.length === 0 ? (
              <div className="text-center py-4 fz-meta">
                No screens created yet.
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                { screens.map((screen) => (
                  <div
                    key={ screen._id }
                    className="p-2 px-3 rounded-3 border d-flex align-items-center justify-content-between gap-2"
                    style={ {
                      backgroundColor: "var(--fz-surface-alt)",
                      borderColor: "var(--fz-border)",
                    } }
                  >
                    <div className="min-w-0">
                      <div className="small fw-semibold text-truncate">
                        #{ screen.screenNumber } — { screen.name }
                      </div>
                      <div className="fz-xs">
                        { screen.totalSeats || 0 } seats ·{ " " }
                        <span className="text-capitalize">{ screen.status }</span>
                      </div>
                    </div>
                    <Link
                      to={ `/theater-admin/screens/${ screen._id }/layout` }
                      className="fz-btn-outline-purple fz-btn-sm text-decoration-none flex-shrink-0"
                    >
                      <Grid2x2 size={ 13 } aria-hidden="true" />
                      <span>Layout</span>
                    </Link>
                  </div>
                )) }
              </div>
            ) }
          </div>
        </div>
      </div>
    </div>
  );
}

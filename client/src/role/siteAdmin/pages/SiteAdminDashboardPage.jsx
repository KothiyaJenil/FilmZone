import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Film,
  MapPin,
  Pencil,
  PlusCircle,
  Users,
} from "lucide-react";
import Loader from "../../../common/components/Loader";
import { getSiteAdminDashboard } from "../../../service/dashboardService";
import useAuthStore from "../../../store/useAuthStore";

const formatDate = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function SiteAdminDashboardPage() {
  const user = useAuthStore((s) => s.user);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getSiteAdminDashboard()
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
          "Failed to load dashboard."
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
          message="Loading Site Admin dashboard..."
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

  const { stats, pendingApprovals = [], recentMovies = [] } = data;

  const kpiCards = [
    {
      label: "Total Users",
      value: stats.users.total,
      sub: `${ stats.users.moviegoers } Moviegoers · ${ stats.users.theaterAdmins } Theatre Admins`,
      icon: Users,
      bg: "var(--fz-purple-soft)",
      color: "var(--fz-purple)",
    },
    {
      label: "Theatres",
      value: stats.theaters.total,
      sub: `${ stats.theaters.approved } Approved · ${ stats.theaters.pending } Pending`,
      icon: Building2,
      bg: "var(--fz-success-soft)",
      color: "var(--fz-success)",
    },
    {
      label: "Active Movies",
      value: stats.movies.total,
      sub: `${ stats.movies.nowShowing } Now Showing · ${ stats.movies.upcoming } Upcoming`,
      icon: Film,
      bg: "var(--fz-yellow-soft)",
      color: "var(--fz-yellow-ink)",
    },
    {
      label: "Cities Covered",
      value: stats.locations.cities,
      sub: `Across ${ stats.locations.states } ${ stats.locations.states === 1 ? "state" : "states" }`,
      icon: MapPin,
      bg: "var(--fz-purple-soft)",
      color: "var(--fz-purple)",
    },
  ];

  return (
    <div className="fz-page-enter">
      {/* Header */ }
      <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 mb-4">
        <div>
          <h1 className="fz-h2 mb-1">
            Welcome back, { (user?.name || "Admin").split(" ")[0] }
          </h1>
          <p className="fz-meta mb-0">
            Live overview of users, theatre approvals, movies, and cities across
            FilmZone.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <Link
            to="/site-admin/approvals"
            className="fz-btn-outline-purple fz-btn-sm text-decoration-none"
          >
            <CheckCircle2 size={ 15 } aria-hidden="true" />
            <span>Approvals ({ stats.theaters.pending })</span>
          </Link>
          <Link
            to="/site-admin/movies/add"
            className="fz-btn-primary fz-btn-sm text-decoration-none"
          >
            <PlusCircle size={ 15 } aria-hidden="true" />
            <span>Add Movie</span>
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
        {/* Pending Approvals */ }
        <div className="col-12 col-xl-7">
          <div className="fz-surface h-100 p-3 p-md-4">
            <div
              className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom"
              style={ { borderColor: "var(--fz-border)" } }
            >
              <div>
                <h2 className="h6 fw-bold mb-0">Pending Theatre Approvals</h2>
                <div className="fz-xs">Latest applications waiting for review</div>
              </div>
              <Link
                to="/site-admin/approvals"
                className="fz-btn-ghost fz-btn-sm text-decoration-none"
                style={ { color: "var(--fz-purple)" } }
              >
                <span>View All</span>
                <ArrowRight size={ 14 } aria-hidden="true" />
              </Link>
            </div>

            { pendingApprovals.length === 0 ? (
              <div className="text-center py-4 fz-meta">
                All caught up — no pending theatre applications.
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                { pendingApprovals.map((th) => (
                  <div
                    key={ th._id }
                    className="p-3 rounded-3 border d-flex flex-wrap align-items-center justify-content-between gap-2"
                    style={ {
                      backgroundColor: "var(--fz-surface-alt)",
                      borderColor: "var(--fz-border)",
                    } }
                  >
                    <div className="min-w-0">
                      <div className="fw-semibold small text-truncate">
                        { th.theatreName }
                      </div>
                      <div className="fz-xs">
                        { th.city }, { th.state } · { th.totalScreens } screens ·{ " " }
                        { formatDate(th.createdAt) }
                      </div>
                    </div>
                    <Link
                      to="/site-admin/approvals"
                      className="fz-btn-outline-purple fz-btn-sm text-decoration-none"
                    >
                      Review
                    </Link>
                  </div>
                )) }
              </div>
            ) }
          </div>
        </div>

        {/* Recent Movies */ }
        <div className="col-12 col-xl-5">
          <div className="fz-surface h-100 p-3 p-md-4">
            <div
              className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom"
              style={ { borderColor: "var(--fz-border)" } }
            >
              <div>
                <h2 className="h6 fw-bold mb-0">Recent Movies</h2>
                <div className="fz-xs">Latest additions to the catalog</div>
              </div>
              <Link
                to="/site-admin/movies"
                className="fz-btn-ghost fz-btn-sm text-decoration-none"
                style={ { color: "var(--fz-purple)" } }
              >
                <span>View All</span>
                <ArrowRight size={ 14 } aria-hidden="true" />
              </Link>
            </div>

            { recentMovies.length === 0 ? (
              <div className="text-center py-4 fz-meta">
                No movies added yet.
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                { recentMovies.map((movie) => (
                  <div
                    key={ movie._id }
                    className="p-2 rounded-3 border d-flex align-items-center justify-content-between gap-2"
                    style={ {
                      backgroundColor: "var(--fz-surface-alt)",
                      borderColor: "var(--fz-border)",
                    } }
                  >
                    <div className="d-flex align-items-center gap-2 min-w-0">
                      <div
                        className="rounded-2 overflow-hidden d-flex align-items-center justify-content-center flex-shrink-0"
                        style={ {
                          width: "36px",
                          height: "50px",
                          backgroundColor: "var(--fz-surface)",
                          border: "1px solid var(--fz-border)",
                        } }
                      >
                        { movie.posterUrl ? (
                          <img
                            src={ movie.posterUrl }
                            alt={ movie.title }
                            className="w-100 h-100"
                            style={ { objectFit: "cover" } }
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <Film size={ 14 } style={ { color: "var(--fz-text-muted)" } } />
                        ) }
                      </div>
                      <div className="min-w-0">
                        <div className="small fw-semibold text-truncate">
                          { movie.title }
                        </div>
                        <div className="fz-xs d-flex align-items-center gap-1">
                          <Clock size={ 11 } aria-hidden="true" />
                          <span>{ movie.durationMinutes } min</span>
                          <span>·</span>
                          <span className="text-capitalize">{ movie.status }</span>
                        </div>
                      </div>
                    </div>

                    <Link
                      to={ `/site-admin/movies/edit/${ movie._id }` }
                      className="fz-btn-secondary fz-btn-sm px-2 text-decoration-none"
                      title={ `Edit ${ movie.title }` }
                    >
                      <Pencil size={ 13 } aria-hidden="true" />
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

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { toast } from "react-toastify";
import {
  Clock,
  Film,
  Pencil,
  PlusCircle,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import Loader from "../../../common/components/Loader";
import { deleteMovie, getMovies } from "../../../service/movieService";
import "./movies.css";

const STATUS_TABS = [
  { key: "all", label: "All" },
  { key: "now-showing", label: "Now Showing" },
  { key: "upcoming", label: "Upcoming" },
  { key: "released", label: "Released" },
  { key: "archived", label: "Archived" },
];

const getStatusBadgeStyle = (status) => {
  switch (status) {
    case "now-showing":
      return {
        label: "Now Showing",
        bg: "var(--fz-success-soft)",
        color: "var(--fz-success)",
      };
    case "upcoming":
      return {
        label: "Upcoming",
        bg: "var(--fz-purple-soft)",
        color: "var(--fz-purple)",
      };
    case "released":
      return {
        label: "Released",
        bg: "var(--fz-yellow-soft)",
        color: "var(--fz-yellow-ink)",
      };
    default:
      return {
        label: "Archived",
        bg: "var(--fz-surface-alt)",
        color: "var(--fz-text-secondary)",
      };
  }
};

const formatDate = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function SiteMoviesPage() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  const fetchList = async (nextStatus = statusFilter, nextSearch = search) => {
    setLoading(true);
    setError("");
    try {
      const res = await getMovies({
        status: nextStatus,
        search: nextSearch.trim() || undefined,
      });
      setMovies(Array.isArray(res?.data?.movies) ? res.data.movies : []);
    } catch (err) {
      setError(
        err?.response?.data?.message || err?.message || "Failed to load movies."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    getMovies({
      status: statusFilter,
      search: search.trim() || undefined,
    })
      .then((res) => {
        if (!active) return;
        setMovies(Array.isArray(res?.data?.movies) ? res.data.movies : []);
      })
      .catch((err) => {
        if (active) {
          setError(
            err?.response?.data?.message ||
            err?.message ||
            "Failed to load movies."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [statusFilter, search]);

  const handleDelete = async (movie) => {
    const confirmed = window.confirm(
      `Permanently delete "${ movie.title }"? This action cannot be undone.`
    );
    if (!confirmed) return;

    setBusyId(movie._id);
    try {
      await deleteMovie(movie._id);
      toast.success(`"${ movie.title }" deleted.`);
      setMovies((prev) => prev.filter((item) => item._id !== movie._id));
    } catch (err) {
      toast.error(
        err?.response?.data?.message || err?.message || "Could not delete movie."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="fz-page-enter">
      {/* Header */ }
      <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 mb-4">
        <div className="min-w-0">
          <nav aria-label="breadcrumb" className="mb-1">
            <ol className="breadcrumb mb-0 small">
              <li className="breadcrumb-item">
                <Link to="/site-admin/dashboard" className="fz-meta">
                  Dashboard
                </Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                Movies
              </li>
            </ol>
          </nav>
          <h1 className="fz-h2 mb-1">Movie Management</h1>
          <p className="fz-meta mb-0">
            Add, update, feature, and manage all movies on FilmZone.
          </p>
        </div>

        <Link
          to="/site-admin/movies/add"
          className="fz-btn-primary fz-btn-sm text-decoration-none flex-shrink-0"
        >
          <PlusCircle size={ 15 } aria-hidden="true" />
          <span>Add Movie</span>
        </Link>
      </div>

      {/* Filters Bar */ }
      <div className="fz-surface p-3 mb-4 d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3">
        <div className="d-flex flex-wrap gap-2">
          { STATUS_TABS.map((tab) => (
            <button
              key={ tab.key }
              type="button"
              className={
                statusFilter === tab.key
                  ? "fz-btn-primary fz-btn-sm"
                  : "fz-btn-secondary fz-btn-sm"
              }
              onClick={ () => setStatusFilter(tab.key) }
            >
              { tab.label }
            </button>
          )) }
        </div>

        <div className="position-relative" style={ { minWidth: "240px" } }>
          <Search
            size={ 15 }
            aria-hidden="true"
            className="position-absolute top-50 translate-middle-y ms-3"
            style={ { color: "var(--fz-text-muted)" } }
          />
          <input
            type="text"
            className="form-control fz-input ps-5"
            placeholder="Search title, director, language..."
            value={ search }
            onChange={ (e) => setSearch(e.target.value) }
          />
        </div>
      </div>

      {/* Data Section */ }
      { loading ? (
        <div className="fz-surface overflow-hidden">
          <Loader
            fullScreen={ false }
            message="Loading movies catalog..."
            tip=""
          />
        </div>
      ) : error ? (
        <div className="fz-surface p-5 text-center">
          <p className="fz-alert-error-text fw-semibold mb-2">{ error }</p>
          <button
            type="button"
            className="fz-btn-outline-purple fz-btn-sm"
            onClick={ () => fetchList() }
          >
            Retry
          </button>
        </div>
      ) : movies.length === 0 ? (
        <div className="fz-surface p-5 text-center">
          <div
            className="d-inline-flex align-items-center justify-content-center mb-3"
            style={ {
              width: "52px",
              height: "52px",
              borderRadius: "50%",
              backgroundColor: "var(--fz-purple-soft)",
              color: "var(--fz-purple)",
            } }
          >
            <Film size={ 24 } aria-hidden="true" />
          </div>
          <p className="h6 fw-semibold mb-1">No Movies Found</p>
          <p className="fz-meta mb-3">
            Add your first movie manually to start scheduling shows.
          </p>
          <Link
            to="/site-admin/movies/add"
            className="fz-btn-primary fz-btn-sm text-decoration-none"
          >
            <PlusCircle size={ 15 } aria-hidden="true" />
            <span>Add First Movie</span>
          </Link>
        </div>
      ) : (
        <div className="fz-surface overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead style={ { backgroundColor: "var(--fz-surface-alt)" } }>
                <tr className="fz-xs text-uppercase">
                  <th className="ps-3 py-3">Movie</th>
                  <th className="py-3">Release</th>
                  <th className="py-3">Languages</th>
                  <th className="py-3">Formats</th>
                  <th className="py-3">Status</th>
                  <th className="py-3">Tags</th>
                  <th className="text-end pe-3 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                { movies.map((movie) => {
                  const badge = getStatusBadgeStyle(movie.status);
                  return (
                    <tr key={ movie._id }>
                      <td className="ps-3 py-3">
                        <div className="d-flex align-items-center gap-3 min-w-0">
                          <div className="fz-movie-thumb">
                            { movie.posterUrl ? (
                              <img
                                src={ movie.posterUrl }
                                alt={ movie.title }
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <Film
                                size={ 18 }
                                style={ { color: "var(--fz-text-muted)" } }
                              />
                            ) }
                          </div>
                          <div className="min-w-0">
                            <div className="fw-semibold text-truncate">
                              { movie.title }
                            </div>
                            <div className="fz-xs d-flex align-items-center gap-2">
                              <span className="d-inline-flex align-items-center gap-1">
                                <Clock size={ 12 } aria-hidden="true" />
                                { movie.durationMinutes } min
                              </span>
                              <span>·</span>
                              <span>{ movie.certification || "Not Rated" }</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="small text-nowrap">
                        { formatDate(movie.releaseDate) }
                      </td>

                      <td>
                        <div className="d-flex flex-wrap gap-1">
                          { (movie.languages || []).slice(0, 2).map((lang) => (
                            <span
                              key={ lang }
                              className="badge fw-normal"
                              style={ {
                                backgroundColor: "var(--fz-surface-alt)",
                                color: "var(--fz-text-secondary)",
                                border: "1px solid var(--fz-border)",
                              } }
                            >
                              { lang }
                            </span>
                          )) }
                          { (movie.languages || []).length > 2 && (
                            <span className="fz-xs align-self-center">
                              +{ movie.languages.length - 2 }
                            </span>
                          ) }
                        </div>
                      </td>

                      <td>
                        <div className="d-flex flex-wrap gap-1">
                          { (movie.formats || []).slice(0, 3).map((fmt) => (
                            <span
                              key={ fmt }
                              className="badge fw-medium"
                              style={ {
                                backgroundColor: "var(--fz-purple-soft)",
                                color: "var(--fz-purple)",
                              } }
                            >
                              { fmt }
                            </span>
                          )) }
                        </div>
                      </td>

                      <td>
                        <span
                          className="badge rounded-pill px-2 py-1 fw-semibold"
                          style={ {
                            backgroundColor: badge.bg,
                            color: badge.color,
                          } }
                        >
                          { badge.label }
                        </span>
                      </td>

                      <td>
                        <div className="d-flex flex-wrap gap-1">
                          { movie.isFeatured && (
                            <span
                              className="badge d-inline-flex align-items-center gap-1"
                              style={ {
                                backgroundColor: "var(--fz-yellow-soft)",
                                color: "var(--fz-yellow-ink)",
                              } }
                            >
                              <Star size={ 11 } aria-hidden="true" />
                              Hero
                            </span>
                          ) }
                          { movie.isRecommended && (
                            <span
                              className="badge"
                              style={ {
                                backgroundColor: "var(--fz-purple-soft)",
                                color: "var(--fz-purple)",
                              } }
                            >
                              Picked
                            </span>
                          ) }
                          { !movie.isFeatured && !movie.isRecommended && (
                            <span className="fz-xs">—</span>
                          ) }
                        </div>
                      </td>

                      <td className="text-end pe-3 text-nowrap">
                        <div className="d-inline-flex gap-1">
                          <Link
                            to={ `/site-admin/movies/edit/${ movie._id }` }
                            className="fz-btn-secondary fz-btn-sm px-2 text-decoration-none"
                            title="Edit movie"
                            aria-label={ `Edit ${ movie.title }` }
                          >
                            <Pencil size={ 14 } aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            className="fz-btn-ghost fz-btn-sm px-2"
                            title="Delete movie"
                            aria-label={ `Delete ${ movie.title }` }
                            disabled={ busyId === movie._id }
                            style={ { color: "var(--fz-error)" } }
                            onClick={ () => handleDelete(movie) }
                          >
                            <Trash2 size={ 14 } aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                }) }
              </tbody>
            </table>
          </div>
        </div>
      ) }
    </div>
  );
}

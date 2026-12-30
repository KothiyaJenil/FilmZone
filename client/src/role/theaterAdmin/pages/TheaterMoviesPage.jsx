import { useEffect, useState } from "react";
import { Link } from "react-router";
import { toast } from "react-toastify";
import { CalendarPlus, Check, Clock, Film, Plus, Search, Trash2 } from "lucide-react";
import Loader from "../../../common/components/Loader";
import {
  addMovieToTheater,
  getTheaterMovies,
  removeMovieFromTheater,
} from "../../../service/theaterAdminService";

export default function TheaterMoviesPage() {
  const [movies, setMovies] = useState([]);
  const [addedCount, setAddedCount] = useState(0);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let active = true;

    const timer = setTimeout(() => {
      getTheaterMovies({
        filter,
        search: search.trim() || undefined,
      })
        .then((res) => {
          if (!active) return;
          const payload = res?.data ?? {};
          setMovies(Array.isArray(payload.movies) ? payload.movies : []);
          setAddedCount(payload.addedCount || 0);
        })
        .catch((err) => {
          if (!active) return;
          toast.error(err?.response?.data?.message || "Failed to load movies.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, search ? 250 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [filter, search]);

  const handleToggle = async (movie) => {
    setBusyId(movie._id);
    try {
      if (movie.isAddedToTheater) {
        await removeMovieFromTheater(movie._id);
        toast.info(`Removed "${ movie.title }" from your theater.`);
        setMovies((prev) =>
          filter === "added"
            ? prev.filter((m) => m._id !== movie._id)
            : prev.map((m) =>
              m._id === movie._id ? { ...m, isAddedToTheater: false } : m
            )
        );
        setAddedCount((c) => Math.max(0, c - 1));
      } else {
        await addMovieToTheater(movie._id);
        toast.success(`"${ movie.title }" added for your theater shows!`);
        setMovies((prev) =>
          prev.map((m) =>
            m._id === movie._id ? { ...m, isAddedToTheater: true } : m
          )
        );
        setAddedCount((c) => c + 1);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Action failed.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="fz-page-enter">
      <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 mb-4">
        <div>
          <h1 className="fz-h2 mb-1">Movies Library</h1>
          <p className="fz-meta mb-0">
            Select movies to add for your theater shows ({ addedCount } added).
          </p>
        </div>

        <Link
          to="/theater-admin/shows"
          className="fz-btn-primary fz-btn-sm text-decoration-none flex-shrink-0"
        >
          <CalendarPlus size={ 15 } aria-hidden="true" />
          <span>Schedule Shows</span>
        </Link>
      </div>

      {/* Filters */ }
      <div className="fz-surface p-3 mb-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
        <div className="d-flex gap-2">
          <button
            type="button"
            className={
              filter === "all"
                ? "fz-btn-primary fz-btn-sm"
                : "fz-btn-secondary fz-btn-sm"
            }
            onClick={ () => {
              setLoading(true);
              setFilter("all");
            } }
          >
            All Movies
          </button>
          <button
            type="button"
            className={
              filter === "added"
                ? "fz-btn-primary fz-btn-sm"
                : "fz-btn-secondary fz-btn-sm"
            }
            onClick={ () => {
              setLoading(true);
              setFilter("added");
            } }
          >
            Added to My Theater ({ addedCount })
          </button>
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
            placeholder="Search movies..."
            value={ search }
            onChange={ (e) => setSearch(e.target.value) }
          />
        </div>
      </div>

      { loading ? (
        <div className="fz-surface overflow-hidden">
          <Loader fullScreen={ false } message="Loading movies..." tip="" />
        </div>
      ) : movies.length === 0 ? (
        <div className="fz-surface p-5 text-center">
          <Film
            size={ 36 }
            className="mb-2"
            style={ { color: "var(--fz-text-muted)" } }
          />
          <p className="h6 fw-semibold mb-1">No movies found</p>
          <p className="fz-meta mb-0">
            { filter === "added"
              ? "Switch to All Movies to add movies for your shows."
              : "No movies match your search." }
          </p>
        </div>
      ) : (
        <div className="row g-3">
          { movies.map((movie) => (
            <div key={ movie._id } className="col-12 col-sm-6 col-lg-4 col-xl-3">
              <div className="fz-surface h-100 overflow-hidden d-flex flex-column">
                <div
                  style={ {
                    aspectRatio: "2 / 3",
                    backgroundColor: "var(--fz-surface-alt)",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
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
                    <Film size={ 32 } style={ { color: "var(--fz-text-muted)" } } />
                  ) }
                </div>

                <div className="p-3 d-flex flex-column flex-grow-1 gap-2">
                  <div className="fw-bold">{ movie.title }</div>
                  <div className="fz-xs d-flex align-items-center gap-2">
                    <span className="d-inline-flex align-items-center gap-1">
                      <Clock size={ 12 } aria-hidden="true" />
                      { movie.durationMinutes } min
                    </span>
                    <span>·</span>
                    <span>{ movie.originalLanguage }</span>
                  </div>

                  <div className="d-flex flex-wrap gap-1">
                    { (movie.formats || []).slice(0, 3).map((fmt) => (
                      <span
                        key={ fmt }
                        className="badge"
                        style={ {
                          backgroundColor: "var(--fz-purple-soft)",
                          color: "var(--fz-purple)",
                        } }
                      >
                        { fmt }
                      </span>
                    )) }
                  </div>

                  <button
                    type="button"
                    disabled={ busyId === movie._id }
                    onClick={ () => handleToggle(movie) }
                    className={ `mt-auto w-100 ${ movie.isAddedToTheater
                        ? "fz-btn-outline-purple fz-btn-sm"
                        : "fz-btn-primary fz-btn-sm"
                      }` }
                  >
                    { busyId === movie._id ? (
                      "Updating..."
                    ) : movie.isAddedToTheater ? (
                      <>
                        <Check size={ 14 } aria-hidden="true" />
                        <span>Added</span>
                        <Trash2 size={ 13 } className="ms-1" aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        <Plus size={ 14 } aria-hidden="true" />
                        <span>Add Movie for Shows</span>
                      </>
                    ) }
                  </button>
                </div>
              </div>
            </div>
          )) }
        </div>
      ) }
    </div>
  );
}

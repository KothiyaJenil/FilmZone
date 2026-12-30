import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Calendar, Clock, Film, RotateCcw, Search, Star } from "lucide-react";
import MovieCardSkeleton from "../components/MovieCardSkeleton";
import { getPublicMovies } from "../../../service/movieService";
import "./moviesPage.css";

const formatReleaseDate = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function MoviesPage() {
  const [status, setStatus] = useState("now-showing");
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("");
  const [genre, setGenre] = useState("");
  const [format, setFormat] = useState("");
  const [sort, setSort] = useState("latest");

  const [movies, setMovies] = useState([]);
  const [filterOptions, setFilterOptions] = useState({
    languages: [],
    genres: [],
    formats: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const timer = setTimeout(() => {
      getPublicMovies({
        status,
        search: search.trim() || undefined,
        language: language || undefined,
        genre: genre || undefined,
        format: format || undefined,
        sort,
      })
        .then((res) => {
          if (!active) return;
          const payload = res?.data ?? {};
          setMovies(Array.isArray(payload.movies) ? payload.movies : []);
          if (payload.filterOptions) {
            setFilterOptions({
              languages: payload.filterOptions.languages || [],
              genres: payload.filterOptions.genres || [],
              formats: payload.filterOptions.formats || [],
            });
          }
          setError("");
        })
        .catch((err) => {
          if (!active) return;
          setError(
            err?.response?.data?.message ||
            err?.message ||
            "Could not load movies right now."
          );
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, search ? 250 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [status, search, language, genre, format, sort]);

  const hasActiveFilters = Boolean(
    search.trim() || language || genre || format || sort !== "latest"
  );

  const handleClearFilters = () => {
    setSearch("");
    setLanguage("");
    setGenre("");
    setFormat("");
    setSort("latest");
  };

  return (
    <div className="container py-4 fz-page-enter">
      {/* Header + Now Showing / Coming Soon Switch */ }
      <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 mb-4">
        <div>
          <h1 className="fz-h2 mb-1">Movies</h1>
          <p className="fz-meta mb-0">
            Explore movies now showing and coming soon near you
          </p>
        </div>

        <div
          className="d-inline-flex p-1 rounded-3 border align-self-start"
          style={ {
            backgroundColor: "var(--fz-surface)",
            borderColor: "var(--fz-border)",
          } }
        >
          <button
            type="button"
            className={
              status === "now-showing"
                ? "fz-btn-primary fz-btn-sm"
                : "fz-btn-ghost fz-btn-sm"
            }
            onClick={ () => {
              setLoading(true);
              setStatus("now-showing");
            } }
          >
            Now Showing
          </button>
          <button
            type="button"
            className={
              status === "upcoming"
                ? "fz-btn-primary fz-btn-sm"
                : "fz-btn-ghost fz-btn-sm"
            }
            onClick={ () => {
              setLoading(true);
              setStatus("upcoming");
            } }
          >
            Coming Soon
          </button>
        </div>
      </div>

      {/* Filters Bar */ }
      <div className="fz-movies-filter-bar mb-4">
        <div className="row g-2 align-items-center">
          {/* Search */ }
          <div className="col-12 col-lg-4">
            <div className="position-relative">
              <Search
                size={ 15 }
                aria-hidden="true"
                className="position-absolute top-50 translate-middle-y ms-3"
                style={ { color: "var(--fz-text-muted)" } }
              />
              <input
                type="text"
                className="form-control fz-input ps-5"
                placeholder="Search movies, actors, director..."
                value={ search }
                onChange={ (e) => setSearch(e.target.value) }
              />
            </div>
          </div>

          {/* Language */ }
          <div className="col-6 col-md-3 col-lg-2">
            <select
              className="form-select fz-input"
              aria-label="Filter by language"
              value={ language }
              onChange={ (e) => {
                setLoading(true);
                setLanguage(e.target.value);
              } }
            >
              <option value="">All Languages</option>
              { filterOptions.languages.map((lang) => (
                <option key={ lang } value={ lang }>
                  { lang }
                </option>
              )) }
            </select>
          </div>

          {/* Genre */ }
          <div className="col-6 col-md-3 col-lg-2">
            <select
              className="form-select fz-input"
              aria-label="Filter by genre"
              value={ genre }
              onChange={ (e) => {
                setLoading(true);
                setGenre(e.target.value);
              } }
            >
              <option value="">All Genres</option>
              { filterOptions.genres.map((g) => (
                <option key={ g } value={ g }>
                  { g }
                </option>
              )) }
            </select>
          </div>

          {/* Format */ }
          <div className="col-6 col-md-3 col-lg-2">
            <select
              className="form-select fz-input"
              aria-label="Filter by format"
              value={ format }
              onChange={ (e) => {
                setLoading(true);
                setFormat(e.target.value);
              } }
            >
              <option value="">All Formats</option>
              { filterOptions.formats.map((fmt) => (
                <option key={ fmt } value={ fmt }>
                  { fmt }
                </option>
              )) }
            </select>
          </div>

          {/* Sort */ }
          <div className="col-6 col-md-3 col-lg-2">
            <select
              className="form-select fz-input"
              aria-label="Sort movies"
              value={ sort }
              onChange={ (e) => {
                setLoading(true);
                setSort(e.target.value);
              } }
            >
              <option value="latest">Latest Release</option>
              <option value="rating">Highest Rated</option>
              <option value="title">Title (A–Z)</option>
              <option value="duration">Shortest First</option>
            </select>
          </div>
        </div>

        {/* Result count + Reset */ }
        { !loading && (
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-2 pt-2 border-top"
            style={ { borderColor: "var(--fz-border)" } }>
            <span className="fz-xs">
              Showing <strong>{ movies.length }</strong>{ " " }
              { movies.length === 1 ? "movie" : "movies" }
            </span>
            { hasActiveFilters && (
              <button
                type="button"
                className="fz-btn-ghost fz-btn-sm py-1 px-2"
                onClick={ handleClearFilters }
              >
                <RotateCcw size={ 13 } aria-hidden="true" />
                <span>Clear Filters</span>
              </button>
            ) }
          </div>
        ) }
      </div>

      {/* Movie Grid / Skeleton / Empty / Error */ }
      { loading ? (
        <MovieCardSkeleton count={ 4 } />
      ) : error ? (
        <div className="fz-surface p-5 text-center">
          <p className="fz-alert-error-text fw-semibold mb-2">{ error }</p>
          <button
            type="button"
            className="fz-btn-outline-purple fz-btn-sm"
            onClick={ () => {
              setLoading(true);
              setError("");
            } }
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
            { hasActiveFilters
              ? "Try adjusting or clearing your filters to see more movies."
              : status === "upcoming"
                ? "No upcoming movies have been announced yet."
                : "No movies are currently showing." }
          </p>
          { hasActiveFilters && (
            <button
              type="button"
              className="fz-btn-outline-purple fz-btn-sm"
              onClick={ handleClearFilters }
            >
              <RotateCcw size={ 14 } aria-hidden="true" />
              <span>Clear Filters</span>
            </button>
          ) }
        </div>
      ) : (
        <div className="row g-3 g-md-4">
          { movies.map((movie) => {
            const score =
              movie.rating?.filmZoneRating || movie.rating?.tmdbRating || 0;

            return (
              <div
                key={ movie._id }
                className="col-6 col-md-4 col-lg-3"
              >
                <Link
                  to={ `/movies/${ movie.slug }` }
                  className="fz-movie-card"
                >
                  <div className="fz-movie-card-poster">
                    { movie.posterUrl ? (
                      <img
                        src={ movie.posterUrl }
                        alt={ movie.title }
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <Film
                        size={ 36 }
                        style={ { color: "var(--fz-text-muted)" } }
                        aria-hidden="true"
                      />
                    ) }

                    <div className="fz-movie-card-badges">
                      <span className="fz-movie-badge-pill">
                        <Star size={ 11 } aria-hidden="true" />
                        { score > 0 ? score.toFixed(1) : "New" }
                      </span>
                      <span className="fz-movie-badge-pill fz-movie-badge-cert">
                        { movie.certification || "NR" }
                      </span>
                    </div>
                  </div>

                  <div className="fz-movie-card-body">
                    <h2 className="fz-movie-card-title">{ movie.title }</h2>

                    <div className="fz-xs text-truncate">
                      { (movie.genres || []).slice(0, 2).join(", ") || "Movie" }
                      { movie.originalLanguage
                        ? ` · ${ movie.originalLanguage }`
                        : "" }
                    </div>

                    <div className="fz-xs d-flex flex-wrap align-items-center gap-2">
                      <span className="d-inline-flex align-items-center gap-1">
                        <Clock size={ 11 } aria-hidden="true" />
                        { movie.durationMinutes } min
                      </span>
                      { movie.releaseDate && (
                        <span className="d-inline-flex align-items-center gap-1">
                          <Calendar size={ 11 } aria-hidden="true" />
                          { formatReleaseDate(movie.releaseDate) }
                        </span>
                      ) }
                    </div>

                    <div className="d-flex flex-wrap gap-1 mt-auto pt-1">
                      { (movie.formats || []).slice(0, 3).map((fmt) => (
                        <span key={ fmt } className="fz-movie-format-pill">
                          { fmt }
                        </span>
                      )) }
                    </div>
                  </div>
                </Link>
              </div>
            );
          }) }
        </div>
      ) }
    </div>
  );
}

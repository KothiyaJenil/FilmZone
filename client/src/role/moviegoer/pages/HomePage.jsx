import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Film,
  Play,
  Star,
  Ticket,
} from "lucide-react";
import MovieCardSkeleton from "../components/MovieCardSkeleton";
import { getHomeMovies } from "../../../service/movieService";
import "./moviesPage.css";
import "./homePage.css";

const formatReleaseDate = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function MovieGridSection({ title, subtitle, linkTo, linkLabel, movies }) {
  if (!movies || movies.length === 0) return null;

  return (
    <section className="mb-5">
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-2 mb-3">
        <div>
          <h2 className="fz-h2 mb-0">{ title }</h2>
          { subtitle && <p className="fz-meta mb-0">{ subtitle }</p> }
        </div>
        { linkTo && (
          <Link
            to={ linkTo }
            className="fz-btn-outline-purple fz-btn-sm text-decoration-none"
          >
            <span>{ linkLabel || "View All" }</span>
            <ArrowRight size={ 14 } aria-hidden="true" />
          </Link>
        ) }
      </div>

      <div className="row g-3 g-md-4">
        { movies.map((movie) => {
          const score =
            movie.rating?.filmZoneRating || movie.rating?.tmdbRating || 0;

          return (
            <div key={ movie._id } className="col-6 col-md-4 col-lg-3">
              <Link to={ `/movies/${ movie.slug }` } className="fz-movie-card">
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
                      size={ 34 }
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
                  <h3 className="fz-movie-card-title">{ movie.title }</h3>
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
    </section>
  );
}

export default function HomePage() {
  const [data, setData] = useState({
    heroMovies: [],
    nowShowing: [],
    recommended: [],
    upcoming: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    let active = true;

    getHomeMovies()
      .then((res) => {
        if (!active) return;
        const payload = res?.data ?? {};
        setData({
          heroMovies: Array.isArray(payload.heroMovies)
            ? payload.heroMovies
            : [],
          nowShowing: Array.isArray(payload.nowShowing)
            ? payload.nowShowing
            : [],
          recommended: Array.isArray(payload.recommended)
            ? payload.recommended
            : [],
          upcoming: Array.isArray(payload.upcoming) ? payload.upcoming : [],
        });
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err?.response?.data?.message ||
          err?.message ||
          "Failed to load home page movies."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const heroCount = data.heroMovies.length;

  useEffect(() => {
    if (heroCount <= 1) return;
    const id = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroCount);
    }, 6000);
    return () => clearInterval(id);
  }, [heroCount]);

  const activeHero =
    heroCount > 0 ? data.heroMovies[heroIndex % heroCount] : null;

  return (
    <div className="container py-4 fz-page-enter">
      {/* Loading State */ }
      { loading ? (
        <div className="d-flex flex-column gap-4">
          <div
            className="fz-surface"
            style={ { height: "360px", borderRadius: "22px" } }
          />
          <MovieCardSkeleton count={ 4 } />
        </div>
      ) : error ? (
        <div className="fz-surface p-5 text-center my-4">
          <p className="fz-alert-error-text fw-semibold mb-2">{ error }</p>
          <Link to="/movies" className="fz-btn-outline-purple fz-btn-sm">
            Browse Movies
          </Link>
        </div>
      ) : (
        <>
          {/* Hero Spotlight Carousel */ }
          { activeHero && (
            <section className="fz-hero mb-5">
              { (activeHero.backdropUrl || activeHero.posterUrl) && (
                <img
                  src={ activeHero.backdropUrl || activeHero.posterUrl }
                  alt={ activeHero.title }
                  className="fz-hero-bg"
                  referrerPolicy="no-referrer"
                />
              ) }
              <div className="fz-hero-overlay" />

              <div className="fz-hero-content">
                <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                  <span className="fz-movie-badge-pill fz-movie-badge-cert">
                    { activeHero.status === "upcoming"
                      ? "Coming Soon"
                      : "Featured" }
                  </span>
                  <span className="fz-movie-badge-pill">
                    { activeHero.certification || "Not Rated" }
                  </span>
                  { activeHero.durationMinutes > 0 && (
                    <span className="fz-movie-badge-pill">
                      <Clock size={ 11 } aria-hidden="true" />
                      { activeHero.durationMinutes } min
                    </span>
                  ) }
                  { (activeHero.rating?.filmZoneRating ||
                    activeHero.rating?.tmdbRating) > 0 && (
                      <span className="fz-movie-badge-pill">
                        <Star size={ 11 } aria-hidden="true" />
                        { (
                          activeHero.rating.filmZoneRating ||
                          activeHero.rating.tmdbRating
                        ).toFixed(1) }
                      </span>
                    ) }
                </div>

                <h1 className="fz-hero-title">{ activeHero.title }</h1>

                { activeHero.description && (
                  <p className="fz-hero-desc mb-3">{ activeHero.description }</p>
                ) }

                <div className="d-flex flex-wrap gap-2">
                  <Link
                    to={ `/movies/${ activeHero.slug }` }
                    className="fz-btn-primary text-decoration-none"
                  >
                    <Ticket size={ 16 } aria-hidden="true" />
                    <span>
                      { activeHero.status === "upcoming"
                        ? "View Details"
                        : "Book Tickets" }
                    </span>
                  </Link>

                  { activeHero.trailerUrl && (
                    <a
                      href={ activeHero.trailerUrl }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="fz-btn-secondary text-decoration-none"
                    >
                      <Play size={ 15 } aria-hidden="true" />
                      <span>Watch Trailer</span>
                    </a>
                  ) }
                </div>
              </div>

              { heroCount > 1 && (
                <>
                  <button
                    type="button"
                    className="fz-hero-nav is-prev"
                    aria-label="Previous featured movie"
                    onClick={ () =>
                      setHeroIndex(
                        (prev) => (prev - 1 + heroCount) % heroCount
                      )
                    }
                  >
                    <ChevronLeft size={ 18 } aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="fz-hero-nav is-next"
                    aria-label="Next featured movie"
                    onClick={ () =>
                      setHeroIndex((prev) => (prev + 1) % heroCount)
                    }
                  >
                    <ChevronRight size={ 18 } aria-hidden="true" />
                  </button>
                  <div className="fz-hero-dots">
                    { data.heroMovies.map((m, idx) => (
                      <button
                        key={ m._id }
                        type="button"
                        aria-label={ `Show slide ${ idx + 1 }` }
                        className={ `fz-hero-dot ${ idx === heroIndex % heroCount ? "is-active" : ""
                          }` }
                        onClick={ () => setHeroIndex(idx) }
                      />
                    )) }
                  </div>
                </>
              ) }
            </section>
          ) }

          {/* Now Showing */ }
          <MovieGridSection
            title="Now Showing"
            subtitle="Top movies playing in cinemas right now"
            linkTo="/movies"
            linkLabel="See All Movies"
            movies={ data.nowShowing }
          />

          {/* Recommended */ }
          <MovieGridSection
            title="Recommended For You"
            subtitle="Handpicked movies from the FilmZone team"
            linkTo="/movies"
            linkLabel="Explore More"
            movies={ data.recommended }
          />

          {/* Coming Soon */ }
          <MovieGridSection
            title="Coming Soon"
            subtitle="Upcoming releases you won't want to miss"
            linkTo="/movies"
            linkLabel="Browse All"
            movies={ data.upcoming }
          />

          {/* Empty state if DB has zero movies */ }
          { !activeHero &&
            data.nowShowing.length === 0 &&
            data.recommended.length === 0 &&
            data.upcoming.length === 0 && (
              <div className="fz-surface p-5 text-center mb-5">
                <Film
                  size={ 36 }
                  className="mb-3"
                  style={ { color: "var(--fz-text-muted)" } }
                  aria-hidden="true"
                />
                <h2 className="h5 fw-bold mb-1">Movies Coming Soon</h2>
                <p className="fz-meta mb-0">
                  No movies are published yet. Check back shortly!
                </p>
              </div>
            ) }

        </>
      ) }
    </div>
  );
}

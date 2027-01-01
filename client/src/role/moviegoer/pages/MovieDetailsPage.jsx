import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useParams } from "react-router";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  Film,
  Globe,
  MapPin,
  Play,
  Star,
  Ticket,
  User,
  X,
} from "lucide-react";
import Loader from "../../../common/components/Loader";
import useAuthStore from "../../../store/useAuthStore";
import { getPublicMovieDetails } from "../../../service/movieService";
import {
  clearGuestCity,
  getGuestCity,
  GUEST_CITY_EVENT,
} from "../../../utils/guestCity";
import "./movieDetailsPage.css";

const formatDuration = (mins) => {
  const total = Number(mins || 0);
  if (total <= 0) return "TBA";
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h > 0 ? `${ h }h ${ m }m` : `${ m }m`;
};

const formatReleaseDate = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDatePill = (dateStr) => {
  const d = new Date(`${ dateStr }T00:00:00`);
  return {
    day: d.toLocaleDateString("en-IN", { weekday: "short" }),
    date: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
  };
};

const getYouTubeEmbedUrl = (url) => {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      const id = parsed.pathname.slice(1);
      return id ? `https://www.youtube.com/embed/${ id }?autoplay=1` : null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      const v = parsed.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${ v }?autoplay=1`;
      if (parsed.pathname.startsWith("/embed/")) return `${ url }?autoplay=1`;
    }
    return null;
  } catch {
    return null;
  }
};

const getInitials = (name) =>
  String(name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

export default function MovieDetailsPage() {
  const { slug } = useParams();
  const showtimesRef = useRef(null);

  const user = useAuthStore((s) => s.user);
  const isLoggedIn = Boolean(user?.id || user?._id);
  const userDbCity = (
    user?.moviegoerProfile?.location ||
    user?.location ||
    ""
  ).trim();

  const [guestCityState, setGuestCityState] = useState(() => getGuestCity());
  const [selectedDate, setSelectedDate] = useState("");
  const [langFilter, setLangFilter] = useState("");
  const [formatFilter, setFormatFilter] = useState("");
  const [trailerOpen, setTrailerOpen] = useState(false);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Listen for guest city updates from MoviegoerNavbar (no page refresh needed)
    // Listen for guest city updates from MoviegoerNavbar (no page refresh needed)
  useEffect(() => {
    const onGuestCityChange = (e) => {
      if (isLoggedIn) return;
      const nextCity = String(e?.detail ?? getGuestCity()).trim();
      setGuestCityState((prev) => {
        if (prev === nextCity) return prev;
        setSelectedDate("");
        setLoading(true);
        return nextCity;
      });
    };
    window.addEventListener(GUEST_CITY_EVENT, onGuestCityChange);
    return () =>
      window.removeEventListener(GUEST_CITY_EVENT, onGuestCityChange);
  }, [isLoggedIn]);

  // Close trailer modal on Escape
  useEffect(() => {
    if (!trailerOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setTrailerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [trailerOpen]);

  const activeCity = isLoggedIn ? userDbCity : guestCityState;

  useEffect(() => {
    let active = true;

    // Only clear guest localStorage if a value actually exists
    if (isLoggedIn && getGuestCity()) {
      clearGuestCity();
    }

    const params = {};
    if (!isLoggedIn && guestCityState) {
      params.city = guestCityState;
    }
    if (selectedDate) {
      params.date = selectedDate;
    }

    getPublicMovieDetails(slug, params)
      .then((res) => {
        if (!active) return;
        const payload = res?.data ?? {};
        setData(payload);
        // Do NOT call setSelectedDate here — the date pill already uses:
        // dStr === (selectedDate || data?.selectedDate)
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err?.response?.data?.message || "Failed to load movie details."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, isLoggedIn, userDbCity, guestCityState, selectedDate]);

  const movie = data?.movie || null;
  const availableDates = data?.availableDates || [];
  const showLanguages = data?.showLanguages || [];
  const showFormats = data?.showFormats || [];
  const similarMovies = data?.similarMovies || [];
  const resolvedCity = data?.city || activeCity;

  const filteredTheaters = useMemo(() => {
    const list = data?.theatersWithShows || [];
    if (!langFilter && !formatFilter) return list;

    return list
      .map((entry) => ({
        ...entry,
        shows: entry.shows.filter((s) => {
          if (langFilter && s.language !== langFilter) return false;
          if (formatFilter && s.format !== formatFilter) return false;
          return true;
        }),
      }))
      .filter((entry) => entry.shows.length > 0);
  }, [data, langFilter, formatFilter]);

  const trailerEmbedUrl = useMemo(
    () => getYouTubeEmbedUrl(movie?.trailerUrl),
    [movie]
  );

  const handleScrollToShows = () => {
    showtimesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (loading && !movie) {
    return (
      <div className="container py-5">
        <div className="fz-surface overflow-hidden">
          <Loader
            fullScreen={ false }
            message="Loading movie details..."
            tip=""
          />
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="container py-5">
        <div className="fz-surface p-5 text-center">
          <p className="fz-alert-error-text fw-semibold mb-3">
            { error || "Movie not found." }
          </p>
          <Link to="/movies" className="fz-btn-outline-purple fz-btn-sm">
            <ArrowLeft size={ 14 } aria-hidden="true" />
            <span>Back to Movies</span>
          </Link>
        </div>
      </div>
    );
  }

  const score =
    movie.rating?.filmZoneRating || movie.rating?.tmdbRating || 0;
  const heroImage = movie.backdropUrl || movie.posterUrl || "";

  return (
    <div className="fz-page-enter pb-5">
      {/* Hero Banner */ }
      <section className="fz-md-hero">
        { heroImage && (
          <img
            src={ heroImage }
            alt=""
            className="fz-md-hero-bg"
            aria-hidden="true"
            referrerPolicy="no-referrer"
          />
        ) }
        <div className="fz-md-hero-overlay" />

        <div className="container position-relative py-4 py-md-5">
          <Link
            to="/movies"
            className="fz-md-back-link d-inline-flex align-items-center gap-1 mb-4"
          >
            <ArrowLeft size={ 15 } aria-hidden="true" />
            <span>All Movies</span>
          </Link>

          <div className="row g-4 align-items-end">
            {/* Poster */ }
            <div className="col-12 col-sm-5 col-md-4 col-lg-3">
              <div className="fz-md-poster-wrap">
                { movie.posterUrl ? (
                  <img
                    src={ movie.posterUrl }
                    alt={ movie.title }
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="fz-md-poster-fallback">
                    <Film size={ 42 } aria-hidden="true" />
                  </div>
                ) }
              </div>
            </div>

            {/* Meta Info */ }
            <div className="col-12 col-sm-7 col-md-8 col-lg-9 text-white">
              <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                <span className="fz-md-pill fz-md-pill-accent">
                  { movie.status === "upcoming" ? "Coming Soon" : "Now Showing" }
                </span>
                <span className="fz-md-pill">
                  { movie.certification || "Not Rated" }
                </span>
                { (movie.formats || []).slice(0, 4).map((fmt) => (
                  <span key={ fmt } className="fz-md-pill">
                    { fmt }
                  </span>
                )) }
              </div>

              <h1 className="fz-md-title mb-2">{ movie.title }</h1>

              {/* Rating strip */ }
              <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
                <span className="fz-md-rating-chip">
                  <Star size={ 14 } fill="currentColor" aria-hidden="true" />
                  <strong>{ score > 0 ? `${ score.toFixed(1) }/10` : "New" }</strong>
                  { movie.rating?.reviewCount > 0 && (
                    <span className="opacity-75 small">
                      ({ movie.rating.reviewCount } votes)
                    </span>
                  ) }
                </span>

                <span className="d-inline-flex align-items-center gap-1 small opacity-90">
                  <Clock size={ 14 } aria-hidden="true" />
                  { formatDuration(movie.durationMinutes) }
                </span>

                { movie.releaseDate && (
                  <span className="d-inline-flex align-items-center gap-1 small opacity-90">
                    <Calendar size={ 14 } aria-hidden="true" />
                    { formatReleaseDate(movie.releaseDate) }
                  </span>
                ) }

                { movie.originalLanguage && (
                  <span className="d-inline-flex align-items-center gap-1 small opacity-90">
                    <Globe size={ 14 } aria-hidden="true" />
                    { movie.originalLanguage }
                  </span>
                ) }
              </div>

              {/* Genres & Languages */ }
              { (movie.genres || []).length > 0 && (
                <div className="d-flex flex-wrap gap-2 mb-3">
                  { movie.genres.map((g) => (
                    <span key={ g } className="fz-md-genre-tag">
                      { g }
                    </span>
                  )) }
                </div>
              ) }

              { (movie.languages || []).length > 0 && (
                <p className="small opacity-85 mb-3">
                  <strong>Languages:</strong> { movie.languages.join(", ") }
                </p>
              ) }

              {/* Actions */ }
              <div className="d-flex flex-wrap gap-2 mt-3">
                { movie.status !== "upcoming" && (
                  <button
                    type="button"
                    className="fz-btn-primary"
                    onClick={ handleScrollToShows }
                  >
                    <Ticket size={ 16 } aria-hidden="true" />
                    <span>Book Tickets</span>
                  </button>
                ) }

                { movie.trailerUrl && (
                  <button
                    type="button"
                    className="fz-md-btn-trailer"
                    onClick={ () => setTrailerOpen(true) }
                  >
                    <Play size={ 15 } fill="currentColor" aria-hidden="true" />
                    <span>Watch Trailer</span>
                  </button>
                ) }
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */ }
      <div className="container mt-4">
        <div className="row g-4">
          {/* Left: Synopsis & Cast */ }
          <div className="col-12">
            <div className="fz-surface p-4 mb-4">
              <h2 className="h5 fw-bold mb-2">About the Movie</h2>
              <p className="fz-meta mb-3" style={ { lineHeight: 1.7 } }>
                { movie.description ||
                  "Synopsis will be updated soon. Check showtimes below to book your seats!" }
              </p>

              { movie.director && (
                <div className="d-inline-flex align-items-center gap-2 small pt-2 border-top">
                  <User
                    size={ 15 }
                    style={ { color: "var(--fz-purple)" } }
                    aria-hidden="true"
                  />
                  <span className="fz-meta">Director:</span>
                  <strong>{ movie.director }</strong>
                </div>
              ) }
            </div>

            { (movie.cast || []).length > 0 && (
              <div className="fz-surface p-4 mb-4">
                <h2 className="h5 fw-bold mb-3">Cast</h2>
                <div className="row g-3">
                  { movie.cast.map((member, idx) => (
                    <div
                      key={ `${ member.name }-${ idx }` }
                      className="col-6 col-sm-4 col-md-3 col-lg-2"
                    >
                      <div className="fz-md-cast-card">
                        <div className="fz-md-cast-avatar">
                          { member.profile ? (
                            <img
                              src={ member.profile }
                              alt={ member.name }
                              loading="lazy"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <span>{ getInitials(member.name) }</span>
                          ) }
                        </div>
                        <div className="small fw-semibold text-truncate w-100">
                          { member.name }
                        </div>
                        { member.characterName && (
                          <div className="fz-xs text-truncate w-100">
                            { member.characterName }
                          </div>
                        ) }
                      </div>
                    </div>
                  )) }
                </div>
              </div>
            ) }

            {/* Showtimes & Theaters Section */ }
            <section ref={ showtimesRef } id="showtimes" className="mb-5">
              <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2 mb-3">
                <div>
                  <h2 className="h4 fw-bold mb-0">
                    Theaters &amp; Showtimes
                    { resolvedCity ? ` in ${ resolvedCity }` : "" }
                  </h2>
                  <p className="fz-meta small mb-0">
                    Select a date and showtime to choose your seats.
                  </p>
                </div>

                {/* Language & Format Show Filters */ }
                { availableDates.length > 0 &&
                  (showLanguages.length > 1 || showFormats.length > 1) && (
                    <div className="d-flex flex-wrap gap-2">
                      { showLanguages.length > 1 && (
                        <select
                          className="form-select form-select-sm fz-input"
                          style={ { width: "auto" } }
                          value={ langFilter }
                          onChange={ (e) => setLangFilter(e.target.value) }
                        >
                          <option value="">All Languages</option>
                          { showLanguages.map((lang) => (
                            <option key={ lang } value={ lang }>
                              { lang }
                            </option>
                          )) }
                        </select>
                      ) }
                      { showFormats.length > 1 && (
                        <select
                          className="form-select form-select-sm fz-input"
                          style={ { width: "auto" } }
                          value={ formatFilter }
                          onChange={ (e) => setFormatFilter(e.target.value) }
                        >
                          <option value="">All Formats</option>
                          { showFormats.map((fmt) => (
                            <option key={ fmt } value={ fmt }>
                              { fmt }
                            </option>
                          )) }
                        </select>
                      ) }
                    </div>
                  ) }
              </div>

              { !resolvedCity ? (
                <div className="fz-surface p-5 text-center">
                  <MapPin
                    size={ 34 }
                    className="mb-2"
                    style={ { color: "var(--fz-purple)" } }
                    aria-hidden="true"
                  />
                  <p className="h6 fw-semibold mb-1">Select Your City</p>
                  <p className="fz-meta mb-0">
                    Pick a city from the top navigation bar to view available
                    theaters and showtimes for <strong>{ movie.title }</strong>.
                  </p>
                </div>
              ) : availableDates.length === 0 ? (
                <div className="fz-surface p-5 text-center">
                  <Building2
                    size={ 34 }
                    className="mb-2"
                    style={ { color: "var(--fz-text-muted)" } }
                    aria-hidden="true"
                  />
                  <p className="h6 fw-semibold mb-1">
                    { movie.status === "upcoming"
                      ? "Bookings Not Open Yet"
                      : `No Shows Scheduled in ${ resolvedCity }` }
                  </p>
                  <p className="fz-meta mb-0">
                    { movie.status === "upcoming"
                      ? "Check back closer to the release date for showtimes."
                      : "Try selecting another city from the navbar or check back later." }
                  </p>
                </div>
              ) : (
                <>
                  {/* Date Pills */ }
                  <div className="d-flex flex-wrap gap-2 mb-3">
                    { availableDates.map((dStr) => {
                      const pill = formatDatePill(dStr);
                      const isActive = dStr === (selectedDate || data?.selectedDate);
                      return (
                        <button
                          key={ dStr }
                          type="button"
                          className={ `fz-md-date-pill ${ isActive ? "is-active" : ""
                            }` }
                          onClick={ () => {
                            if (dStr === selectedDate) return;
                            setLoading(true);
                            setSelectedDate(dStr);
                          } }
                        >
                          <span className="fz-md-date-day">{ pill.day }</span>
                          <span className="fz-md-date-num">{ pill.date }</span>
                        </button>
                      );
                    }) }
                  </div>

                  { loading ? (
                    <div className="fz-surface overflow-hidden">
                      <Loader
                        fullScreen={ false }
                        message="Updating showtimes..."
                        tip=""
                      />
                    </div>
                  ) : filteredTheaters.length === 0 ? (
                    <div className="fz-surface p-4 text-center">
                      <p className="fz-meta mb-2">
                        No showtimes match your selected language/format filter.
                      </p>
                      <button
                        type="button"
                        className="fz-btn-outline-purple fz-btn-sm"
                        onClick={ () => {
                          setLangFilter("");
                          setFormatFilter("");
                        } }
                      >
                        Clear Show Filters
                      </button>
                    </div>
                  ) : (
                    <div className="d-flex flex-column gap-3">
                      { filteredTheaters.map(({ theater, shows }) => (
                        <div key={ theater._id } className="fz-surface p-3 p-md-4">
                          <div className="row g-3 align-items-center">
                            <div className="col-12 col-lg-4">
                              <Link
                                to={ `/theaters/${ theater._id }` }
                                className="h6 fw-bold mb-1 d-inline-block text-decoration-none"
                                style={ { color: "var(--fz-text)" } }
                              >
                                { theater.theatreName }
                              </Link>
                              <div className="fz-xs d-flex align-items-start gap-1">
                                <MapPin
                                  size={ 12 }
                                  className="mt-1 flex-shrink-0"
                                  aria-hidden="true"
                                />
                                <span>
                                  { theater.address }, { theater.city }
                                </span>
                              </div>
                              { (theater.amenities || []).length > 0 && (
                                <div className="d-flex flex-wrap gap-1 mt-2">
                                  { theater.amenities.slice(0, 3).map((item) => (
                                    <span
                                      key={ item }
                                      className="fz-movie-format-pill"
                                    >
                                      { item }
                                    </span>
                                  )) }
                                </div>
                              ) }
                            </div>

                            <div className="col-12 col-lg-8">
                              <div className="d-flex flex-wrap gap-2">
                                { shows.map((show) => (
                                  <Link
                                    key={ show._id }
                                    to={ `/shows/${ show._id }/seats` }
                                    className="fz-md-show-btn"
                                    title={ `${ show.screen?.name || "Screen" } · ${ show.screen?.soundSystem || ""
                                      }` }
                                  >
                                    <span className="fw-bold tabular-nums">
                                      { show.startTime }
                                    </span>
                                    <span className="fz-md-show-meta">
                                      { show.format } · { show.language }
                                    </span>
                                  </Link>
                                )) }
                              </div>
                            </div>
                          </div>
                        </div>
                      )) }
                    </div>
                  ) }
                </>
              ) }
            </section>

            {/* Similar Movies */ }
            { similarMovies.length > 0 && (
              <section>
                <h2 className="h5 fw-bold mb-3">You Might Also Like</h2>
                <div className="row g-3">
                  { similarMovies.map((sim) => {
                    const simScore =
                      sim.rating?.filmZoneRating || sim.rating?.tmdbRating || 0;
                    return (
                      <div key={ sim._id } className="col-6 col-md-4 col-lg-3">
                        <Link
                          to={ `/movies/${ sim.slug }` }
                          className="fz-movie-card"
                          onClick={ () => {
                            setSelectedDate("");
                            setLangFilter("");
                            setFormatFilter("");
                            setLoading(true);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          } }
                        >
                          <div className="fz-movie-card-poster">
                            { sim.posterUrl ? (
                              <img
                                src={ sim.posterUrl }
                                alt={ sim.title }
                                loading="lazy"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <Film
                                size={ 32 }
                                style={ { color: "var(--fz-text-muted)" } }
                                aria-hidden="true"
                              />
                            ) }
                            <div className="fz-movie-card-badges">
                              <span className="fz-movie-badge-pill">
                                <Star size={ 11 } aria-hidden="true" />
                                { simScore > 0 ? simScore.toFixed(1) : "New" }
                              </span>
                            </div>
                          </div>
                          <div className="fz-movie-card-body">
                            <h3 className="fz-movie-card-title">{ sim.title }</h3>
                            <div className="fz-xs text-truncate">
                              { (sim.genres || []).slice(0, 2).join(", ") }
                            </div>
                          </div>
                        </Link>
                      </div>
                    );
                  }) }
                </div>
              </section>
            ) }
          </div>
        </div>
      </div>

      {/* Trailer Modal */ }
      { trailerOpen &&
        movie.trailerUrl &&
        createPortal(
          <div
            className="fz-md-trailer-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={ `${ movie.title } Trailer` }
            onClick={ (e) => {
              if (e.target === e.currentTarget) setTrailerOpen(false);
            } }
          >
            <div className="fz-md-trailer-dialog">
              <div className="d-flex align-items-center justify-content-between px-3 py-2 border-bottom">
                <strong className="text-truncate">{ movie.title } — Trailer</strong>
                <button
                  type="button"
                  className="fz-btn-secondary fz-btn-sm px-2 ms-auto"
                  aria-label="Close trailer"
                  onClick={ () => setTrailerOpen(false) }
                >
                  <X size={ 16 } aria-hidden="true" />
                </button>
              </div>
              <div className="ratio ratio-16x9 bg-dark">
                { trailerEmbedUrl ? (
                  <iframe
                    src={ trailerEmbedUrl }
                    title={ `${ movie.title } Trailer` }
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="d-flex flex-column align-items-center justify-content-center text-white gap-3 p-4">
                    <p className="mb-0">
                      This trailer cannot be embedded directly.
                    </p>
                    <a
                      href={ movie.trailerUrl }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="fz-btn-primary fz-btn-sm text-decoration-none"
                    >
                      Open Trailer in New Tab
                    </a>
                  </div>
                ) }
              </div>
            </div>
          </div>,
          document.body
        ) }
    </div>
  );
}

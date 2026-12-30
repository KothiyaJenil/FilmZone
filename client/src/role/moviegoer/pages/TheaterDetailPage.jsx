import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { Clock, Film, MapPin, Monitor, Ticket } from "lucide-react";
import Loader from "../../../common/components/Loader";
import { getPublicTheaterDetails } from "../../../service/theaterAdminService";

const formatDatePill = (dateStr) => {
  const d = new Date(`${ dateStr }T00:00:00`);
  return {
    day: d.toLocaleDateString("en-IN", { weekday: "short" }),
    label: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
  };
};

export default function TheaterDetailPage() {
  const { theaterId } = useParams();
  const [theater, setTheater] = useState(null);
  const [availableDates, setAvailableDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [activeMovies, setActiveMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getPublicTheaterDetails(theaterId, selectedDate || undefined)
      .then((res) => {
        if (!active) return;
        const payload = res?.data ?? {};
        setTheater(payload.theater || null);
        setAvailableDates(
          Array.isArray(payload.availableDates) ? payload.availableDates : []
        );
        if (!selectedDate && payload.selectedDate) {
          setSelectedDate(payload.selectedDate);
        }
        setActiveMovies(
          Array.isArray(payload.activeMovies) ? payload.activeMovies : []
        );
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err?.response?.data?.message || "Failed to load theater details."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [theaterId, selectedDate]);

  if (loading) {
    return (
      <div className="container py-5">
        <div className="fz-surface overflow-hidden">
          <Loader
            fullScreen={ false }
            message="Loading theater & showtimes..."
            tip=""
          />
        </div>
      </div>
    );
  }

  if (error || !theater) {
    return (
      <div className="container py-5">
        <div className="fz-surface p-5 text-center">
          <p className="fz-alert-error-text fw-semibold mb-3">
            { error || "Theater not found." }
          </p>
          <Link to="/movies" className="fz-btn-outline-purple fz-btn-sm">
            Back to Movies
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4 fz-page-enter">
      {/* Theater Info Banner */ }
      <div className="fz-surface p-4 mb-4">
        <h1 className="fz-h2 mb-1">{ theater.theatreName }</h1>
        <div className="fz-meta d-flex flex-wrap align-items-center gap-3 mb-2">
          <span className="d-inline-flex align-items-center gap-1">
            <MapPin size={ 14 } aria-hidden="true" />
            { theater.address }, { theater.city }, { theater.state } -{ " " }
            { theater.pincode }
          </span>
          <span className="d-inline-flex align-items-center gap-1">
            <Monitor size={ 14 } aria-hidden="true" />
            { theater.totalScreens } Screens
          </span>
        </div>
        { (theater.amenities || []).length > 0 && (
          <div className="d-flex flex-wrap gap-1 mt-2">
            { theater.amenities.map((item) => (
              <span
                key={ item }
                className="badge fw-normal"
                style={ {
                  backgroundColor: "var(--fz-surface-alt)",
                  color: "var(--fz-text-secondary)",
                  border: "1px solid var(--fz-border)",
                } }
              >
                { item }
              </span>
            )) }
          </div>
        ) }
      </div>

      {/* Date Selector */ }
      { availableDates.length > 0 && (
        <div className="d-flex flex-wrap gap-2 mb-4">
          { availableDates.map((dStr) => {
            const pill = formatDatePill(dStr);
            const active = dStr === selectedDate;
            return (
              <button
                key={ dStr }
                type="button"
                className={
                  active
                    ? "fz-btn-primary fz-btn-sm"
                    : "fz-btn-secondary fz-btn-sm"
                }
                onClick={ () => {
                  setLoading(true);
                  setSelectedDate(dStr);
                } }
              >
                { pill.day } · { pill.label }
              </button>
            );
          }) }
        </div>
      ) }

      {/* Active Movies & Showtimes */ }
      <h2 className="h5 fw-bold mb-3">Now Showing at { theater.theatreName }</h2>

      { activeMovies.length === 0 ? (
        <div className="fz-surface p-5 text-center">
          <Film
            size={ 36 }
            className="mb-2"
            style={ { color: "var(--fz-text-muted)" } }
          />
          <p className="h6 fw-semibold mb-1">No Active Shows on This Date</p>
          <p className="fz-meta mb-0">
            Select another date above or check back later.
          </p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          { activeMovies.map(({ movie, shows }) => (
            <div key={ movie._id } className="fz-surface p-3 p-md-4">
              <div className="d-flex flex-column flex-md-row gap-3">
                <Link
                  to={ `/movies/${ movie.slug }` }
                  className="flex-shrink-0 overflow-hidden rounded-3 border"
                  style={ {
                    width: "84px",
                    height: "120px",
                    borderColor: "var(--fz-border)",
                    backgroundColor: "var(--fz-surface-alt)",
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
                    <div className="w-100 h-100 d-flex align-items-center justify-content-center">
                      <Film
                        size={ 24 }
                        style={ { color: "var(--fz-text-muted)" } }
                      />
                    </div>
                  ) }
                </Link>

                <div className="flex-grow-1">
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                    <Link
                      to={ `/movies/${ movie.slug }` }
                      className="h6 fw-bold mb-0 text-decoration-none"
                      style={ { color: "var(--fz-text)" } }
                    >
                      { movie.title }
                    </Link>
                    <span
                      className="badge"
                      style={ {
                        backgroundColor: "var(--fz-purple-soft)",
                        color: "var(--fz-purple)",
                      } }
                    >
                      { movie.certification || "NR" }
                    </span>
                  </div>

                  <div className="fz-xs mb-3 d-flex flex-wrap align-items-center gap-2">
                    <span className="d-inline-flex align-items-center gap-1">
                      <Clock size={ 12 } aria-hidden="true" />
                      { movie.durationMinutes } min
                    </span>
                    <span>·</span>
                    <span>{ (movie.genres || []).join(", ") }</span>
                  </div>

                  <div className="d-flex flex-wrap gap-2">
                    { shows.map((show) => (
                      <Link
                        key={ show._id }
                        to={ `/shows/${ show._id }/seats` }
                        className="fz-btn-outline-purple fz-btn-sm text-decoration-none"
                      >
                        <Ticket size={ 13 } aria-hidden="true" />
                        <span>
                          { show.startTime } · { show.format } · { show.language }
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
    </div>
  );
}

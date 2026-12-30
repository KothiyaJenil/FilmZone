import { useEffect, useState } from "react";
import { Link } from "react-router";
import { toast } from "react-toastify";
import {
  Calendar,
  Clock,
  Lock,
  PlusCircle,
  Trash2,
  X,
} from "lucide-react";
import Loader from "../../../common/components/Loader";
import {
  createTheaterShow,
  deleteTheaterShow,
  getTheaterShows,
} from "../../../service/theaterAdminService";

export default function TheaterShowsPage() {
  const [week, setWeek] = useState("current");
  const [windowInfo, setWindowInfo] = useState(null);
  const [canScheduleNextWeek, setCanScheduleNextWeek] = useState(false);
  const [shows, setShows] = useState([]);
  const [addedMovies, setAddedMovies] = useState([]);
  const [screens, setScreens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    movieId: "",
    screenId: "",
    showDate: "",
    startTime: "18:30",
    language: "",
    format: "2D",
  });

  const reloadShows = async (targetWeek = week) => {
    setLoading(true);
    try {
      const res = await getTheaterShows(targetWeek);
      const payload = res?.data ?? {};
      setWindowInfo(payload.window || null);
      setCanScheduleNextWeek(Boolean(payload.canScheduleNextWeek));
      setShows(Array.isArray(payload.shows) ? payload.shows : []);
      setAddedMovies(
        Array.isArray(payload.addedMovies) ? payload.addedMovies : []
      );
      setScreens(Array.isArray(payload.screens) ? payload.screens : []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load shows.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    getTheaterShows(week)
      .then((res) => {
        if (!active) return;
        const payload = res?.data ?? {};
        setWindowInfo(payload.window || null);
        setCanScheduleNextWeek(Boolean(payload.canScheduleNextWeek));
        setShows(Array.isArray(payload.shows) ? payload.shows : []);
        setAddedMovies(
          Array.isArray(payload.addedMovies) ? payload.addedMovies : []
        );
        setScreens(Array.isArray(payload.screens) ? payload.screens : []);
      })
      .catch((err) => {
        if (!active) return;
        toast.error(err?.response?.data?.message || "Failed to load shows.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [week]);

  const openCreateModal = (defaultDate) => {
    const firstMovie = addedMovies[0];
    setForm({
      movieId: firstMovie?._id || "",
      screenId: screens[0]?._id || "",
      showDate: defaultDate || windowInfo?.today || windowInfo?.startDate || "",
      startTime: "18:30",
      language: firstMovie?.originalLanguage || "Hindi",
      format: firstMovie?.formats?.[0] || "2D",
    });
    setModalOpen(true);
  };

  const handleMovieChange = (movieId) => {
    const movie = addedMovies.find((m) => m._id === movieId);
    setForm((prev) => ({
      ...prev,
      movieId,
      language: movie?.originalLanguage || prev.language,
      format: movie?.formats?.[0] || prev.format,
    }));
  };

  const handleCreateShow = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createTheaterShow(form);
      toast.success("Show scheduled successfully!");
      setModalOpen(false);
      await reloadShows(week);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Could not create show.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteShow = async (showId) => {
    if (!window.confirm("Delete this show?")) return;
    try {
      await deleteTheaterShow(showId);
      toast.info("Show deleted.");
      await reloadShows(week);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Could not delete show.");
    }
  };

  const isNextWeekLocked = week === "next" && !canScheduleNextWeek;
  const selectedMovieObj = addedMovies.find((m) => m._id === form.movieId);

  return (
    <div className="fz-page-enter">
      {/* Header */ }
      <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 mb-4">
        <div>
          <h1 className="fz-h2 mb-1">Weekly Show Schedule</h1>
          <p className="fz-meta mb-0">
            Schedule shows Monday to Sunday. Next week opens on Friday &amp;
            Saturday.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <div className="d-inline-flex gap-1 p-1 rounded-3 border" style={ { borderColor: "var(--fz-border)", backgroundColor: "var(--fz-surface)" } }>
            <button
              type="button"
              className={
                week === "current"
                  ? "fz-btn-primary fz-btn-sm"
                  : "fz-btn-ghost fz-btn-sm"
              }
              onClick={ () => {
                setLoading(true);
                setWeek("current");
              } }
            >
              This Week
            </button>
            <button
              type="button"
              className={
                week === "next"
                  ? "fz-btn-primary fz-btn-sm"
                  : "fz-btn-ghost fz-btn-sm"
              }
              onClick={ () => {
                setLoading(true);
                setWeek("next");
              } }
            >
              { !canScheduleNextWeek && <Lock size={ 13 } aria-hidden="true" /> }
              <span>Next Week</span>
            </button>
          </div>

          <button
            type="button"
            className="fz-btn-primary fz-btn-sm"
            disabled={
              loading ||
              isNextWeekLocked ||
              addedMovies.length === 0 ||
              screens.length === 0
            }
            onClick={ () => openCreateModal() }
          >
            <PlusCircle size={ 15 } aria-hidden="true" />
            <span>Add Show</span>
          </button>
        </div>
      </div>

      {/* Notices */ }
      { !loading && isNextWeekLocked && (
        <div
          className="fz-surface p-3 mb-4 d-flex align-items-center gap-2 small"
          style={ {
            backgroundColor: "var(--fz-yellow-soft)",
            color: "var(--fz-yellow-ink)",
          } }
        >
          <Lock size={ 16 } aria-hidden="true" />
          <span>
            Next week&apos;s shows (Mon–Sun) can only be added on{ " " }
            <strong>Friday or Saturday</strong>.
          </span>
        </div>
      ) }

      { !loading && addedMovies.length === 0 && (
        <div className="fz-surface p-3 mb-4 d-flex flex-wrap align-items-center justify-content-between gap-2">
          <span className="small">
            You haven&apos;t added any movies to your theater yet.
          </span>
          <Link
            to="/theater-admin/movies"
            className="fz-btn-outline-purple fz-btn-sm text-decoration-none"
          >
            Go to Movies Library
          </Link>
        </div>
      ) }

      {/* Monday -> Sunday Grid */ }
      { loading ? (
        <div className="fz-surface overflow-hidden">
          <Loader
            fullScreen={ false }
            message="Loading weekly schedule..."
            tip=""
          />
        </div>
      ) : (
        <div className="row g-3">
          { (windowInfo?.days || []).map((day) => {
            const dayShows = shows.filter((s) => s.showDate === day.date);
            const isPast = day.date < (windowInfo?.today || "");

            return (
              <div key={ day.date } className="col-12 col-md-6 col-xl-4">
                <div className="fz-surface h-100 p-3 d-flex flex-column gap-2">
                  <div
                    className="d-flex align-items-center justify-content-between pb-2 border-bottom"
                    style={ { borderColor: "var(--fz-border)" } }
                  >
                    <div>
                      <div className="fw-bold d-flex align-items-center gap-2">
                        <Calendar size={ 14 } style={ { color: "var(--fz-purple)" } } />
                        { day.dayName } — { day.label }
                      </div>
                      <div className="fz-xs">{ day.date }</div>
                    </div>

                    { !isPast &&
                      !isNextWeekLocked &&
                      addedMovies.length > 0 &&
                      screens.length > 0 && (
                        <button
                          type="button"
                          className="fz-btn-ghost fz-btn-sm px-2"
                          title={ `Add show on ${ day.date }` }
                          onClick={ () => openCreateModal(day.date) }
                        >
                          <PlusCircle size={ 15 } aria-hidden="true" />
                        </button>
                      ) }
                  </div>

                  { dayShows.length === 0 ? (
                    <div className="fz-xs py-3 text-center">
                      No shows scheduled
                    </div>
                  ) : (
                    <div className="d-flex flex-column gap-2">
                      { dayShows.map((show) => (
                        <div
                          key={ show._id }
                          className="p-2 rounded-3 border d-flex align-items-start justify-content-between gap-2"
                          style={ {
                            backgroundColor: "var(--fz-surface-alt)",
                            borderColor: "var(--fz-border)",
                          } }
                        >
                          <div className="min-w-0">
                            <div className="small fw-semibold text-truncate">
                              { show.movie?.title || "Movie" }
                            </div>
                            <div className="fz-xs d-flex flex-wrap align-items-center gap-1">
                              <Clock size={ 11 } aria-hidden="true" />
                              <span>
                                { show.startTime }–{ show.endTime }
                              </span>
                              <span>·</span>
                              <span>{ show.screen?.name }</span>
                            </div>
                            <div className="fz-xs">
                              { show.language } · { show.format }
                            </div>
                          </div>

                          <button
                            type="button"
                            className="fz-btn-ghost fz-btn-sm px-1"
                            style={ { color: "var(--fz-error)" } }
                            title="Delete show"
                            onClick={ () => handleDeleteShow(show._id) }
                          >
                            <Trash2 size={ 14 } aria-hidden="true" />
                          </button>
                        </div>
                      )) }
                    </div>
                  ) }
                </div>
              </div>
            );
          }) }
        </div>
      ) }

      {/* Create Show Modal */ }
      { modalOpen && (
        <div
          className="modal d-block"
          style={ { backgroundColor: "rgba(0,0,0,0.55)", zIndex: 1060 } }
          onClick={ () => setModalOpen(false) }
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={ (e) => e.stopPropagation() }
          >
            <div
              className="modal-content border-0 shadow-lg"
              style={ {
                backgroundColor: "var(--fz-surface)",
                color: "var(--fz-text)",
                borderRadius: "16px",
              } }
            >
              <div
                className="modal-header border-bottom"
                style={ { borderColor: "var(--fz-border)" } }
              >
                <h5 className="modal-title fw-bold mb-0">Add Show</h5>
                <button
                  type="button"
                  className="fz-btn-ghost btn-sm border-0 p-1"
                  onClick={ () => setModalOpen(false) }
                >
                  <X size={ 18 } />
                </button>
              </div>

              <form onSubmit={ handleCreateShow }>
                <div className="modal-body d-flex flex-column gap-3">
                  <div>
                    <label className="form-label small fw-semibold mb-1">
                      Movie *
                    </label>
                    <select
                      className="form-select fz-input"
                      value={ form.movieId }
                      onChange={ (e) => handleMovieChange(e.target.value) }
                      required
                    >
                      { addedMovies.map((m) => (
                        <option key={ m._id } value={ m._id }>
                          { m.title } ({ m.durationMinutes } min)
                        </option>
                      )) }
                    </select>
                  </div>

                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label small fw-semibold mb-1">
                        Screen *
                      </label>
                      <select
                        className="form-select fz-input"
                        value={ form.screenId }
                        onChange={ (e) =>
                          setForm((p) => ({ ...p, screenId: e.target.value }))
                        }
                        required
                      >
                        { screens.map((s) => (
                          <option key={ s._id } value={ s._id }>
                            { s.name } ({ s.totalSeats } seats)
                          </option>
                        )) }
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold mb-1">
                        Date (Mon–Sun) *
                      </label>
                      <select
                        className="form-select fz-input"
                        value={ form.showDate }
                        onChange={ (e) =>
                          setForm((p) => ({ ...p, showDate: e.target.value }))
                        }
                        required
                      >
                        { (windowInfo?.days || [])
                          .filter((d) => d.date >= (windowInfo?.today || ""))
                          .map((d) => (
                            <option key={ d.date } value={ d.date }>
                              { d.dayName } — { d.label }
                            </option>
                          )) }
                      </select>
                    </div>
                  </div>

                  <div className="row g-2">
                    <div className="col-4">
                      <label className="form-label small fw-semibold mb-1">
                        Start Time *
                      </label>
                      <input
                        type="time"
                        className="form-control fz-input"
                        value={ form.startTime }
                        onChange={ (e) =>
                          setForm((p) => ({ ...p, startTime: e.target.value }))
                        }
                        required
                      />
                    </div>
                    <div className="col-4">
                      <label className="form-label small fw-semibold mb-1">
                        Language
                      </label>
                      <select
                        className="form-select fz-input"
                        value={ form.language }
                        onChange={ (e) =>
                          setForm((p) => ({ ...p, language: e.target.value }))
                        }
                      >
                        { (
                          selectedMovieObj?.languages || [form.language || "Hindi"]
                        ).map((lang) => (
                          <option key={ lang } value={ lang }>
                            { lang }
                          </option>
                        )) }
                      </select>
                    </div>
                    <div className="col-4">
                      <label className="form-label small fw-semibold mb-1">
                        Format
                      </label>
                      <select
                        className="form-select fz-input"
                        value={ form.format }
                        onChange={ (e) =>
                          setForm((p) => ({ ...p, format: e.target.value }))
                        }
                      >
                        { (selectedMovieObj?.formats || ["2D"]).map((fmt) => (
                          <option key={ fmt } value={ fmt }>
                            { fmt }
                          </option>
                        )) }
                      </select>
                    </div>
                  </div>
                </div>

                <div
                  className="modal-footer border-top"
                  style={ { borderColor: "var(--fz-border)" } }
                >
                  <button
                    type="button"
                    className="fz-btn-secondary fz-btn-sm"
                    onClick={ () => setModalOpen(false) }
                    disabled={ saving }
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="fz-btn-primary fz-btn-sm"
                    disabled={ saving }
                  >
                    { saving ? "Saving..." : "Create Show" }
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      ) }
    </div>
  );
}

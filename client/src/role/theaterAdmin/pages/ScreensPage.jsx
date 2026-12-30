import { useEffect, useMemo, useState } from "react";
import {
  Grid2x2,
  Monitor,
  Pencil,
  PlusCircle,
  Sparkles,
  Trash2,
  Volume2,
} from "lucide-react";
import { Link } from "react-router";
import { toast } from "react-toastify";
import Loader from "../../../common/components/Loader";
import {
  autoGenerateScreens,
  createScreen,
  deleteScreen,
  getScreens,
  updateScreen,
} from "../../../service/screenService";
import ScreenFormModal from "../components/ScreenFormModal";

function getStatusBadge(status) {
  switch (status) {
    case "active":
      return {
        label: "Active",
        bg: "var(--fz-success-soft)",
        color: "var(--fz-success)",
        border: "var(--fz-success-soft)",
      };
    case "maintenance":
      return {
        label: "Maintenance",
        bg: "var(--fz-yellow-soft)",
        color: "var(--fz-yellow-ink)",
        border: "var(--fz-yellow-border)",
      };
    default:
      return {
        label: "Inactive",
        bg: "var(--fz-surface-alt)",
        color: "var(--fz-text-secondary)",
        border: "var(--fz-border)",
      };
  }
}

export default function ScreensPage() {
  const [theater, setTheater] = useState(null);
  const [screens, setScreens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingScreen, setEditingScreen] = useState(null);

  const loadScreens = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getScreens();
      const payload = res?.data ?? {};
      setTheater(payload.theater ?? null);
      setScreens(Array.isArray(payload.screens) ? payload.screens : []);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load screens."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    getScreens()
      .then((res) => {
        if (!active) return;
        const payload = res?.data ?? {};
        setTheater(payload.theater ?? null);
        setScreens(Array.isArray(payload.screens) ? payload.screens : []);
      })
      .catch((err) => {
        if (active) {
          setError(
            err?.response?.data?.message ||
            err?.message ||
            "Failed to load screens."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const maxScreens = Number(theater?.totalScreens || 0);
  const remaining = Math.max(0, maxScreens - screens.length);

  const nextAvailableNumber = useMemo(() => {
    const used = new Set(screens.map((s) => Number(s.screenNumber)));
    for (let i = 1; i <= maxScreens; i += 1) {
      if (!used.has(i)) return i;
    }
    return maxScreens + 1;
  }, [screens, maxScreens]);

  const progressPct =
    maxScreens > 0
      ? Math.min(100, Math.round((screens.length / maxScreens) * 100))
      : 0;

  const handleAutoGenerate = async () => {
    setBusy(true);
    try {
      const res = await autoGenerateScreens();
      toast.success(res?.message || "Remaining screens created!");
      await loadScreens();
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
        err?.message ||
        "Could not auto-generate screens."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSaveScreen = async (payload) => {
    setBusy(true);
    try {
      if (payload.id) {
        await updateScreen(payload.id, {
          screenNumber: payload.screenNumber,
          name: payload.name,
          formats: payload.formats,
          soundSystem: payload.soundSystem,
          status: payload.status,
        });
        toast.success(`${ payload.name } updated successfully!`);
      } else {
        await createScreen(payload);
        toast.success(`${ payload.name } created successfully!`);
      }
      setModalOpen(false);
      setEditingScreen(null);
      await loadScreens();
    } catch (err) {
      toast.error(
        err?.response?.data?.message || err?.message || "Could not save screen."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (screen) => {
    const confirmed = window.confirm(
      `Delete "${ screen.name }" (Screen #${ screen.screenNumber })?`
    );
    if (!confirmed) return;

    setBusy(true);
    try {
      await deleteScreen(screen._id);
      toast.info(`${ screen.name } deleted.`);
      await loadScreens();
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
        err?.message ||
        "Could not delete screen."
      );
    } finally {
      setBusy(false);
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
                <Link to="/theater-admin/dashboard" className="fz-meta">
                  Dashboard
                </Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                Screens
              </li>
            </ol>
          </nav>
          <h1 className="fz-h2 mb-1">Screen Management</h1>
          <p className="fz-meta mb-0 text-capitalize">
            { theater?.theatreName
              ? `Configure screens for ${ theater.theatreName }`
              : "Create and configure your cinema screens before designing seat layouts." }
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2 flex-shrink-0">
          { remaining > 0 && (
            <button
              type="button"
              className="fz-btn-outline-purple fz-btn-sm"
              disabled={ loading || busy }
              onClick={ handleAutoGenerate }
            >
              <Sparkles size={ 15 } aria-hidden="true" />
              <span>Auto-Create { remaining } Remaining</span>
            </button>
          ) }
          <button
            type="button"
            className="fz-btn-primary fz-btn-sm"
            disabled={ loading || busy || remaining === 0 }
            onClick={ () => {
              setEditingScreen(null);
              setModalOpen(true);
            } }
          >
            <PlusCircle size={ 15 } aria-hidden="true" />
            <span>Add Screen</span>
          </button>
        </div>
      </div>

      {/* Screen Capacity Progress Card */ }
      { !loading && theater && (
        <div className="fz-surface p-3 mb-4">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
            <span className="small fw-semibold">
              Screens Created:{ " " }
              <span className="tabular-nums" style={ { color: "var(--fz-purple)" } }>
                { screens.length } / { maxScreens }
              </span>
            </span>
            <span className="fz-xs">
              { remaining > 0
                ? `${ remaining } slot(s) available`
                : "All screens created — update total screens in Theatre Profile to add more." }
            </span>
          </div>
          <div
            className="w-100 rounded-pill overflow-hidden"
            style={ { height: "8px", backgroundColor: "var(--fz-surface-alt)" } }
          >
            <div
              className="h-100 rounded-pill"
              style={ {
                width: `${ progressPct }%`,
                backgroundColor: "var(--fz-purple)",
                transition: "width 0.3s ease",
              } }
            />
          </div>
        </div>
      ) }

      {/* Data Section */ }
      { loading || busy ? (
        <div className="fz-surface overflow-hidden">
          <Loader
            fullScreen={ false }
            message={
              busy ? "Updating screens..." : "Loading your theatre screens..."
            }
            tip=""
          />
        </div>
      ) : error ? (
        <div className="fz-surface p-5 text-center">
          <p className="fz-alert-error-text fw-semibold mb-2">{ error }</p>
          <button
            type="button"
            className="fz-btn-outline-purple fz-btn-sm"
            onClick={ loadScreens }
          >
            Retry
          </button>
        </div>
      ) : screens.length === 0 ? (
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
            <Monitor size={ 24 } aria-hidden="true" />
          </div>
          <p className="h6 fw-semibold mb-1">No Screens Created Yet</p>
          <p className="fz-meta mb-3">
            Your theatre has <strong>{ maxScreens }</strong>{ " " }
            { maxScreens === 1 ? "screen" : "screens" } registered. Create them
            one by one or auto-create all at once.
          </p>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            { remaining > 0 && (
              <button
                type="button"
                className="fz-btn-primary fz-btn-sm"
                onClick={ handleAutoGenerate }
              >
                <Sparkles size={ 15 } aria-hidden="true" />
                <span>Auto-Create All { maxScreens } Screens</span>
              </button>
            ) }
            <button
              type="button"
              className="fz-btn-outline-purple fz-btn-sm"
              onClick={ () => {
                setEditingScreen(null);
                setModalOpen(true);
              } }
            >
              <PlusCircle size={ 15 } aria-hidden="true" />
              <span>Add Manually</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="row g-3">
          { screens.map((screen) => {
            const badge = getStatusBadge(screen.status);
            return (
              <div key={ screen._id } className="col-12 col-md-6 col-xl-4">
                <div className="fz-surface fz-surface-hover h-100 p-3 p-md-4 d-flex flex-column justify-content-between gap-3">
                  <div>
                    <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
                      <div className="d-flex align-items-center gap-2 min-w-0">
                        <span
                          className="d-inline-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                          style={ {
                            width: "36px",
                            height: "36px",
                            borderRadius: "var(--fz-radius-sm)",
                            backgroundColor: "var(--fz-purple-soft)",
                            color: "var(--fz-purple)",
                            fontSize: "0.85rem",
                          } }
                        >
                          #{ screen.screenNumber }
                        </span>
                        <div className="min-w-0">
                          <h2 className="h6 fw-bold mb-0 text-truncate">
                            { screen.name }
                          </h2>
                          <span className="fz-xs d-inline-flex align-items-center gap-1">
                            <Volume2 size={ 12 } aria-hidden="true" />
                            { screen.soundSystem }
                          </span>
                        </div>
                      </div>

                      <span
                        className="badge rounded-pill fw-semibold px-2 py-1 flex-shrink-0"
                        style={ {
                          backgroundColor: badge.bg,
                          color: badge.color,
                          border: `1px solid ${ badge.border }`,
                        } }
                      >
                        { badge.label }
                      </span>
                    </div>

                    <div className="d-flex flex-wrap gap-1 mt-2">
                      { (screen.formats || []).map((fmt) => (
                        <span
                          key={ fmt }
                          className="px-2 py-1 rounded-pill fz-xs fw-medium"
                          style={ {
                            backgroundColor: "var(--fz-surface-alt)",
                            border: "1px solid var(--fz-border)",
                            color: "var(--fz-text-secondary)",
                          } }
                        >
                          { fmt }
                        </span>
                      )) }
                    </div>

                    <div className="fz-xs mt-3">
                      <strong>Total Seats:</strong>{ " " }
                      <span className="tabular-nums">
                        { screen.totalSeats || 0 }
                      </span>{ " " }
                      { screen.totalSeats === 0 && (
                        <span style={ { color: "var(--fz-yellow-ink)" } }>
                          (Layout not designed yet)
                        </span>
                      ) }
                    </div>
                  </div>

                  <div
                    className="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-3 border-top"
                    style={ { borderColor: "var(--fz-border)" } }
                  >
                    <Link
                      to={ `/theater-admin/screens/${ screen._id }/layout` }
                      className="fz-btn-soft fz-btn-sm"
                    >
                      <Grid2x2 size={ 14 } aria-hidden="true" />
                      <span>Design Seats</span>
                    </Link>

                    <div className="d-inline-flex align-items-center gap-1">
                      <button
                        type="button"
                        className="fz-btn-secondary fz-btn-sm px-2"
                        title="Edit screen"
                        aria-label={ `Edit ${ screen.name }` }
                        onClick={ () => {
                          setEditingScreen(screen);
                          setModalOpen(true);
                        } }
                      >
                        <Pencil size={ 14 } aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="fz-btn-ghost fz-btn-sm px-2"
                        title="Delete screen"
                        aria-label={ `Delete ${ screen.name }` }
                        style={ { color: "var(--fz-error)" } }
                        onClick={ () => handleDelete(screen) }
                      >
                        <Trash2 size={ 14 } aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          }) }
        </div>
      ) }

      {/* Add / Edit Screen Modal */ }
      <ScreenFormModal
        key={
          editingScreen?._id ||
          (modalOpen ? `add-${ nextAvailableNumber }` : "closed")
        }
        open={ modalOpen }
        existing={ editingScreen }
        maxScreens={ maxScreens }
        nextAvailableNumber={ nextAvailableNumber }
        submitting={ busy }
        onClose={ () => {
          if (busy) return;
          setModalOpen(false);
          setEditingScreen(null);
        } }
        onSubmit={ handleSaveScreen }
      />
    </div>
  );
}

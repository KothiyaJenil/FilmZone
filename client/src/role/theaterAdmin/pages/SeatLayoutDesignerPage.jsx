import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "react-toastify";
import {
  Accessibility,
  Check,
  Layers,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import Loader from "../../../common/components/Loader";
import {
  getScreenById,
  getScreens,
  saveScreenSeatLayout,
} from "../../../service/screenService";
import "./seatLayoutDesigner.css";

const DEFAULT_CATEGORIES = {
  standard: { label: "Standard", basePrice: 180 },
  premium: { label: "Premium", basePrice: 280 },
  recliner: { label: "Recliner", basePrice: 450 },
  wheelchair: { label: "Wheelchair", basePrice: 180 },
};

const TOOLS = [
  { key: "standard", label: "Standard", swatch: "var(--fz-surface)" },
  { key: "premium", label: "Premium", swatch: "#EFE7FF" },
  { key: "recliner", label: "Recliner", swatch: "var(--fz-yellow-soft)" },
  { key: "wheelchair", label: "Wheelchair", swatch: "#E6F4F1" },
  { key: "disabled", label: "Disabled Seat", swatch: "#F3F2F8" },
  { key: "gap", label: "Aisle / Gap", swatch: "#FAF8FF" },
];

const getRowLabel = (index) => {
  let n = index;
  let label = "";
  while (n >= 0) {
    label = String.fromCharCode((n % 26) + 65) + label;
    n = Math.floor(n / 26) - 1;
  }
  return label;
};

const resolveSeatStatus = (type, existingStatus) => {
  if (type === "gap") return "gap";
  if (type === "disabled") return "disabled";
  if (existingStatus === "locked" || existingStatus === "booked") {
    return existingStatus;
  }
  return "available";
};

const recomputeGrid = (rawGrid) =>
  rawGrid.map((row, rowIndex) => {
    const rowLabel = row.rowLabel || getRowLabel(rowIndex);
    let seatNumber = 0;

    const seats = row.seats.map((seat, colIndex) => {
      if (seat.type === "gap") {
        return {
          seatCode: null,
          colIndex,
          number: null,
          type: "gap",
          status: "gap",
        };
      }

      seatNumber += 1;
      return {
        seatCode: `${ rowLabel }${ seatNumber }`,
        colIndex,
        number: seatNumber,
        type: seat.type,
        status: resolveSeatStatus(seat.type, seat.status),
      };
    });

    return { rowLabel, rowIndex, seats };
  });

const buildInitialGrid = (rows = 8, cols = 12) => {
  const raw = Array.from({ length: rows }, (_, rIdx) => {
    const rowLabel = getRowLabel(rIdx);
    const defaultType =
      rIdx === 0 ? "recliner" : rIdx <= 2 ? "premium" : "standard";

    const seats = Array.from({ length: cols }, (__, cIdx) => ({
      seatCode: null,
      colIndex: cIdx,
      number: null,
      type: cIdx === 3 || cIdx === 8 ? "gap" : defaultType,
      status: cIdx === 3 || cIdx === 8 ? "gap" : "available",
    }));

    return { rowLabel, rowIndex: rIdx, seats };
  });

  return recomputeGrid(raw);
};

export default function SeatLayoutDesignerPage() {
  const { screenId } = useParams();
  const navigate = useNavigate();

  const [allScreens, setAllScreens] = useState([]);
  const [screen, setScreen] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [cols, setCols] = useState(12);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [grid, setGrid] = useState([]);
  const [activeTool, setActiveTool] = useState("premium");
  const [screenPosTop, setScreenPosTop] = useState(true);

  useEffect(() => {
    let active = true;

    Promise.all([getScreenById(screenId), getScreens()])
      .then(([screenRes, listRes]) => {
        if (!active) return;

        const data = screenRes?.data?.screen;
        if (!data) throw new Error("Screen not found.");

        setScreen(data);
        setAllScreens(
          Array.isArray(listRes?.data?.screens) ? listRes.data.screens : []
        );

        if (data.seatLayout?.grid?.length > 0) {
          setCols(data.seatLayout.cols);
          setCategories({
            ...DEFAULT_CATEGORIES,
            ...(data.seatLayout.categories || {}),
          });
          setGrid(recomputeGrid(data.seatLayout.grid));
        } else {
          setCols(12);
          setCategories(DEFAULT_CATEGORIES);
          setGrid(buildInitialGrid(8, 12));
        }
      })
      .catch((err) => {
        if (!active) return;
        toast.error(err?.response?.data?.message || "Failed to load screen.");
        navigate("/theater-admin/screens");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [screenId, navigate]);

  const counts = useMemo(() => {
    let totalSeats = 0;
    let standard = 0;
    let premium = 0;
    let recliner = 0;
    let wheelchair = 0;
    let disabled = 0;

    grid.forEach((row) =>
      row.seats.forEach((seat) => {
        if (seat.type !== "gap") {
          totalSeats += 1;
          if (seat.type === "disabled") disabled += 1;
          else if (seat.type === "recliner") recliner += 1;
          else if (seat.type === "premium") premium += 1;
          else if (seat.type === "wheelchair") wheelchair += 1;
          else standard += 1;
        }
      })
    );

    return {
      totalSeats,
      activeSeats: totalSeats - disabled,
      standard,
      premium,
      recliner,
      wheelchair,
      disabled,
    };
  }, [grid]);

  const handlePaintCell = (rowIndex, colIndex) => {
    setGrid((prev) => {
      const next = prev.map((row, rIdx) => {
        if (rIdx !== rowIndex) return row;
        return {
          ...row,
          seats: row.seats.map((seat, cIdx) => {
            if (cIdx !== colIndex) return seat;
            if (activeTool === "disabled") {
              const nextType =
                seat.type === "disabled" ? "standard" : "disabled";
              return {
                ...seat,
                type: nextType,
                status: resolveSeatStatus(nextType, seat.status),
              };
            }
            return {
              ...seat,
              type: activeTool,
              status: resolveSeatStatus(activeTool, seat.status),
            };
          }),
        };
      });
      return recomputeGrid(next);
    });
  };

  const handlePaintRow = (rowIndex) => {
    setGrid((prev) => {
      const next = prev.map((row, rIdx) => {
        if (rIdx !== rowIndex) return row;
        return {
          ...row,
          seats: row.seats.map((seat) => ({
            ...seat,
            type: activeTool,
            status: resolveSeatStatus(activeTool, seat.status),
          })),
        };
      });
      return recomputeGrid(next);
    });
  };

  const handleAddRow = () => {
    if (grid.length >= 20) {
      toast.warning("Maximum 20 rows allowed per screen.");
      return;
    }

    setGrid((prev) => {
      const nextIndex = prev.length;
      const newLabel = getRowLabel(nextIndex);
      const refRow = prev[0]?.seats || [];
      const seats = Array.from({ length: cols }, (__, cIdx) => {
        const isGap = refRow[cIdx]?.type === "gap";
        return {
          seatCode: null,
          colIndex: cIdx,
          number: null,
          type: isGap ? "gap" : "standard",
          status: isGap ? "gap" : "available",
        };
      });

      return recomputeGrid([...prev, { rowLabel: newLabel, rowIndex: nextIndex, seats }]);
    });
  };

  const handleRemoveRow = (rowIndex) => {
    if (grid.length <= 2) {
      toast.warning("Keep at least two rows in an auditorium.");
      return;
    }

    setGrid((prev) => recomputeGrid(prev.filter((_, idx) => idx !== rowIndex)));
  };

  const handleRenumber = () => {
    setGrid((prev) => recomputeGrid(prev));
    toast.info("Seats renumbered sequentially.");
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Reset this screen layout to the default grid?"
    );
    if (!confirmed) return;
    setGrid(buildInitialGrid(8, cols));
  };

  const handlePriceChange = (key, value) => {
    setCategories((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        basePrice: value === "" ? "" : Math.max(0, Number(value)),
      },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const normalizedCategories = Object.fromEntries(
        Object.entries(categories).map(([key, val]) => [
          key,
          {
            label: val.label,
            basePrice: Number(val.basePrice) || 0,
          },
        ])
      );

      const payload = {
        rows: grid.length,
        cols,
        categories: normalizedCategories,
        grid: recomputeGrid(grid),
      };

      const res = await saveScreenSeatLayout(screenId, payload);
      toast.success(
        res?.message || `Layout saved (${ res?.data?.totalSeats } seats).`
      );
      setScreen((prev) =>
        prev
          ? {
            ...prev,
            totalSeats: res?.data?.totalSeats ?? counts.activeSeats,
            seatLayout: res?.data?.seatLayout ?? payload,
          }
          : prev
      );
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to save seat layout."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="fz-surface overflow-hidden">
        <Loader
          fullScreen={ false }
          message="Loading seat layout designer..."
          tip=""
        />
      </div>
    );
  }

  const screenBar = (
    <div className={ `fz-screen-bar ${ screenPosTop ? "" : "is-bottom" }` }>
      <div className="fz-screen-curve" />
      <div className="fz-screen-text">
        SCREEN ({ screenPosTop ? "TOP / FRONT" : "BOTTOM" })
      </div>
    </div>
  );

  return (
    <div className="fz-page-enter">
      {/* Page Head */ }
      <div className="d-flex flex-column flex-lg-row align-items-lg-end justify-content-between gap-3 mb-4">
        <div className="min-w-0">
          <nav aria-label="breadcrumb" className="mb-1">
            <ol className="breadcrumb mb-0 small">
              <li className="breadcrumb-item">
                <Link to="/theater-admin/dashboard" className="fz-meta">
                  Dashboard
                </Link>
              </li>
              <li className="breadcrumb-item">
                <Link to="/theater-admin/screens" className="fz-meta">
                  Screens
                </Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                { screen?.name || "Layout" }
              </li>
            </ol>
          </nav>
          <h1 className="fz-h2 mb-1">Visual Seat Layout Designer</h1>
          <p className="fz-meta mb-0">
            Click any seat or aisle gap to paint categories, add/remove rows,
            and configure pricing tiers.
          </p>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2 flex-shrink-0">
          { allScreens.length > 1 && (
            <select
              className="form-select fz-input"
              style={ { width: "auto", minWidth: "160px" } }
              value={ screenId }
              onChange={ (e) =>
                navigate(`/theater-admin/screens/${ e.target.value }/layout`)
              }
            >
              { allScreens.map((sc) => (
                <option key={ sc._id } value={ sc._id }>
                  { sc.name } (#{ sc.screenNumber })
                </option>
              )) }
            </select>
          ) }

          <button
            type="button"
            className="fz-btn-primary fz-btn-sm"
            disabled={ saving }
            onClick={ handleSave }
          >
            <Check size={ 15 } aria-hidden="true" />
            <span>{ saving ? "Saving..." : "Save Layout" }</span>
          </button>
        </div>
      </div>

      {/* Top Paint Brush Toolbar Card */ }
      <div className="fz-surface p-3 p-md-4 mb-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div>
            <div className="fz-xs mb-2 fw-bold text-uppercase">
              Seat Paint Brush
            </div>
            <div className="d-flex gap-2 flex-wrap">
              { TOOLS.map((tool) => (
                <button
                  key={ tool.key }
                  type="button"
                  className={
                    activeTool === tool.key
                      ? "fz-btn-primary fz-btn-sm"
                      : "fz-btn-secondary fz-btn-sm"
                  }
                  onClick={ () => setActiveTool(tool.key) }
                >
                  <span
                    className="fz-tool-swatch"
                    style={ { background: tool.swatch } }
                  />
                  <span>{ tool.label }</span>
                </button>
              )) }
            </div>
          </div>

          <div className="d-flex gap-2 flex-wrap">
            <button
              type="button"
              className="fz-btn-secondary fz-btn-sm"
              onClick={ handleAddRow }
            >
              <Plus size={ 14 } aria-hidden="true" />
              <span>Add Row</span>
            </button>
            <button
              type="button"
              className="fz-btn-secondary fz-btn-sm"
              onClick={ () => setScreenPosTop((prev) => !prev) }
            >
              <Layers size={ 14 } aria-hidden="true" />
              <span>Flip Screen ({ screenPosTop ? "Top" : "Bottom" })</span>
            </button>
            <button
              type="button"
              className="fz-btn-secondary fz-btn-sm"
              onClick={ handleRenumber }
            >
              <SlidersHorizontal size={ 14 } aria-hidden="true" />
              <span>Renumber Seats</span>
            </button>
            <button
              type="button"
              className="fz-btn-ghost fz-btn-sm"
              style={ { color: "var(--fz-error)" } }
              onClick={ handleReset }
            >
              <RotateCcw size={ 14 } aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-Column Designer Grid */ }
      <div className="fz-seat-layout-grid">
        {/* Left: Seat Canvas */ }
        <div className="fz-seat-canvas">
          { screenPosTop && screenBar }

          <div className="fz-seat-scroll">
            <div className="fz-seat-grid-inner">
              { grid.map((row) => (
                <div key={ `${ row.rowLabel }-${ row.rowIndex }` } className="fz-seat-row">
                  <button
                    type="button"
                    className="fz-seat-row-label"
                    title={ `Click to paint entire row ${ row.rowLabel } as ${ activeTool }` }
                    onClick={ () => handlePaintRow(row.rowIndex) }
                  >
                    { row.rowLabel }
                  </button>

                  { row.seats.map((seat) => {
                    if (seat.type === "gap") {
                      return (
                        <button
                          key={ `${ row.rowLabel }-${ seat.colIndex }` }
                          type="button"
                          className="fz-seat is-aisle-gap"
                          title="Aisle gap — click with brush to place seat"
                          onClick={ () => handlePaintCell(row.rowIndex, seat.colIndex) }
                        >
                          ·
                        </button>
                      );
                    }

                    const typeCls =
                      seat.type === "disabled"
                        ? "is-disabled-seat"
                        : seat.type === "recliner"
                          ? "is-recliner"
                          : seat.type === "premium"
                            ? "is-premium"
                            : seat.type === "wheelchair"
                              ? "is-accessible"
                              : "";

                    return (
                      <button
                        key={ `${ row.rowLabel }-${ seat.colIndex }` }
                        type="button"
                        className={ `fz-seat ${ typeCls }` }
                        title={ `${ seat.seatCode } (${ seat.type } • ${ seat.status })` }
                        onClick={ () => handlePaintCell(row.rowIndex, seat.colIndex) }
                      >
                        { seat.type === "wheelchair" ? (
                          <Accessibility size={ 13 } aria-hidden="true" />
                        ) : (
                          seat.number
                        ) }
                      </button>
                    );
                  }) }

                  <button
                    type="button"
                    className="fz-seat-row-del"
                    title={ `Remove row ${ row.rowLabel }` }
                    aria-label={ `Remove row ${ row.rowLabel }` }
                    onClick={ () => handleRemoveRow(row.rowIndex) }
                  >
                    <X size={ 13 } aria-hidden="true" />
                  </button>
                </div>
              )) }
            </div>
          </div>

          { !screenPosTop && screenBar }

          {/* Legend */ }
          <div className="fz-seat-legend">
            <span className="fz-legend-item">
              <span
                className="fz-legend-box"
                style={ { background: "var(--fz-surface)" } }
              />
              Standard ({ counts.standard })
            </span>
            <span className="fz-legend-item">
              <span
                className="fz-legend-box"
                style={ { background: "#EFE7FF", borderColor: "#C6B2F8" } }
              />
              Premium ({ counts.premium })
            </span>
            <span className="fz-legend-item">
              <span
                className="fz-legend-box"
                style={ {
                  background: "var(--fz-yellow-soft)",
                  borderColor: "var(--fz-yellow)",
                } }
              />
              Recliner ({ counts.recliner })
            </span>
            <span className="fz-legend-item">
              <span
                className="fz-legend-box"
                style={ { background: "#E6F4F1", borderColor: "#A5D8CB" } }
              />
              Wheelchair ({ counts.wheelchair })
            </span>
            <span className="fz-legend-item">
              <span
                className="fz-legend-box"
                style={ { background: "#F3F2F8" } }
              />
              Disabled ({ counts.disabled })
            </span>
          </div>
        </div>

        {/* Right: Pricing & Capacity Sidebar */ }
        <aside className="d-flex flex-column gap-4">
          <div className="fz-surface p-3 p-md-4">
            <h2 className="h6 fw-bold mb-3">Seat Pricing Tiers</h2>
            <div className="d-flex flex-column gap-3">
              { Object.entries(categories).map(([key, cat]) => (
                <div key={ key }>
                  <label className="form-label small fw-medium mb-1">
                    { cat.label } Tier (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="10000"
                    className="form-control fz-input"
                    value={ cat.basePrice }
                    onChange={ (e) => handlePriceChange(key, e.target.value) }
                  />
                </div>
              )) }
            </div>
          </div>

          <div className="fz-surface p-3 p-md-4">
            <h2 className="h6 fw-bold mb-3">Capacity Summary</h2>
            <div className="d-flex flex-column gap-2 fz-meta">
              <div className="d-flex justify-content-between">
                <span>Total Rows</span>
                <strong className="tabular-nums">{ grid.length }</strong>
              </div>
              <div className="d-flex justify-content-between">
                <span>Active Bookable Seats</span>
                <strong className="tabular-nums">{ counts.activeSeats }</strong>
              </div>
              <div className="d-flex justify-content-between">
                <span>Disabled / Blocked</span>
                <strong className="tabular-nums">{ counts.disabled }</strong>
              </div>
              <div className="d-flex justify-content-between">
                <span>Total Installed Seats</span>
                <strong className="tabular-nums">{ counts.totalSeats }</strong>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "react-toastify";
import {
  Accessibility,
  Check,
  Eye,
  GripVertical,
  Layers,
  Minus,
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
import SeatLayoutPreviewModal from "../components/SeatLayoutPreviewModal";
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
  { key: "disabled", label: "Disabled", swatch: "#F3F2F8" },
  { key: "gap", label: "Walking Area (Gap)", swatch: "#FAF8FF" },
];

const ROW_LEVEL_TIERS = new Set(["standard", "premium", "recliner"]);
const MIN_ROWS = 1;
const MAX_ROWS = 26; // A–Z
const MIN_COLS = 1; // No hard upper limit (N columns)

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

// Always re-computes rowLabel (A, B, C...) and sequential seat numbers
const recomputeGrid = (rawGrid) =>
  rawGrid.map((row, rowIndex) => {
    const rowLabel = getRowLabel(rowIndex);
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
        seatCode: `${rowLabel}${seatNumber}`,
        colIndex,
        number: seatNumber,
        type: seat.type,
        status: resolveSeatStatus(seat.type, seat.status),
      };
    });

    return { rowLabel, rowIndex, seats };
  });

// Primary billable tier for divider banner (never "wheelchair" / "gap" / "disabled")
const getRowPrimaryTier = (row) => {
  for (const seat of row.seats) {
    if (ROW_LEVEL_TIERS.has(seat.type)) return seat.type;
  }
  return null;
};

const reorderArray = (arr, fromIndex, toIndex) => {
  const next = [...arr];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
};

const buildInitialGrid = (rows = 8, cols = 12) => {
  const raw = Array.from({ length: rows }, (_, rIdx) => {
    const rowLabel = getRowLabel(rIdx);
    const defaultType =
      rIdx === 0 ? "recliner" : rIdx <= 2 ? "premium" : "standard";

    const seats = Array.from({ length: cols }, (__, cIdx) => {
      const isWalkway = cols >= 8 && (cIdx === 3 || cIdx === cols - 4);
      return {
        seatCode: null,
        colIndex: cIdx,
        number: null,
        type: isWalkway ? "gap" : defaultType,
        status: isWalkway ? "gap" : "available",
      };
    });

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
  const [previewOpen, setPreviewOpen] = useState(false);

  const [rowsInput, setRowsInput] = useState("8");
  const [colsInput, setColsInput] = useState("12");
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [grid, setGrid] = useState([]);
  const [activeTool, setActiveTool] = useState("standard");
  const [screenPosTop, setScreenPosTop] = useState(true);

  // Drag & Drop state
  const [dragRowIdx, setDragRowIdx] = useState(null);
  const [dragOverRowIdx, setDragOverRowIdx] = useState(null);
  const [dragColIdx, setDragColIdx] = useState(null);
  const [dragOverColIdx, setDragOverColIdx] = useState(null);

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
          const loadedGrid = recomputeGrid(data.seatLayout.grid);
          const loadedMaxCols = loadedGrid.reduce(
            (max, row) => Math.max(max, row.seats.length),
            MIN_COLS
          );
          setRowsInput(String(loadedGrid.length));
          setColsInput(String(loadedMaxCols));
          setCategories({
            ...DEFAULT_CATEGORIES,
            ...(data.seatLayout.categories || {}),
          });
          setGrid(loadedGrid);
        } else {
          setRowsInput("8");
          setColsInput("12");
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

  // Pure calculation — ESLint react-hooks/immutability clean
  const counts = useMemo(() => {
    const perRow = grid.map((row) => {
      let activeInRow = 0;
      let standard = 0;
      let premium = 0;
      let recliner = 0;
      let wheelchair = 0;
      let disabledInRow = 0;
      let gapsInRow = 0;

      for (const seat of row.seats) {
        if (seat.type === "gap") {
          gapsInRow += 1;
        } else if (seat.type === "disabled") {
          disabledInRow += 1;
        } else {
          activeInRow += 1;
          if (seat.type === "recliner") recliner += 1;
          else if (seat.type === "premium") premium += 1;
          else if (seat.type === "wheelchair") wheelchair += 1;
          else standard += 1;
        }
      }

      return {
        rowLabel: row.rowLabel,
        slotCount: row.seats.length,
        activeInRow,
        standard,
        premium,
        recliner,
        wheelchair,
        disabledInRow,
        gapsInRow,
      };
    });

    const slotCounts = perRow.map((r) => r.slotCount);
    const maxCols = slotCounts.length > 0 ? Math.max(...slotCounts) : MIN_COLS;
    const minCols = slotCounts.length > 0 ? Math.min(...slotCounts) : 0;

    const standard = perRow.reduce((sum, r) => sum + r.standard, 0);
    const premium = perRow.reduce((sum, r) => sum + r.premium, 0);
    const recliner = perRow.reduce((sum, r) => sum + r.recliner, 0);
    const wheelchair = perRow.reduce((sum, r) => sum + r.wheelchair, 0);
    const disabled = perRow.reduce((sum, r) => sum + r.disabledInRow, 0);
    const walkingAreas = perRow.reduce((sum, r) => sum + r.gapsInRow, 0);
    const activeSeats = perRow.reduce((sum, r) => sum + r.activeInRow, 0);

    return {
      totalSeats: activeSeats + disabled,
      activeSeats,
      standard,
      premium,
      recliner,
      wheelchair,
      disabled,
      walkingAreas,
      maxCols,
      minCols,
      isVariableWidth: perRow.length > 0 && minCols !== maxCols,
      perRow,
    };
  }, [grid]);

  // Apply uniform rows (1-26 / A-Z) and N columns (>= 1) across all rows
  const handleApplyDimensions = (e) => {
    e?.preventDefault();
    const nextRows = Math.min(
      MAX_ROWS,
      Math.max(MIN_ROWS, Math.floor(Number(rowsInput) || MIN_ROWS))
    );
    const nextCols = Math.max(
      MIN_COLS,
      Math.floor(Number(colsInput) || MIN_COLS)
    );

    setRowsInput(String(nextRows));
    setColsInput(String(nextCols));

    setGrid((prev) => {
      const refLastRow = prev[prev.length - 1];
      const fallbackTier = refLastRow
        ? getRowPrimaryTier(refLastRow) || "standard"
        : "standard";

      const resized = Array.from({ length: nextRows }, (_, rIdx) => {
        const existingRow = prev[rIdx];
        const rowTier = existingRow
          ? getRowPrimaryTier(existingRow) || fallbackTier
          : fallbackTier;

        const seats = Array.from({ length: nextCols }, (__, cIdx) => {
          const existingSeat = existingRow?.seats?.[cIdx];
          if (existingSeat) return existingSeat;
          const templateIsGap = refLastRow?.seats?.[cIdx]?.type === "gap";
          return {
            seatCode: null,
            colIndex: cIdx,
            number: null,
            type: templateIsGap ? "gap" : rowTier,
            status: templateIsGap ? "gap" : "available",
          };
        });

        return { rowLabel: getRowLabel(rIdx), rowIndex: rIdx, seats };
      });

      return recomputeGrid(resized);
    });

    toast.info(`Grid updated to ${nextRows} rows × ${nextCols} slots.`);
  };

  // Resize a SINGLE row's custom column/seat count (any N >= 1)
  const handleResizeRowCols = (rowIndex, rawNextCount) => {
    const parsed = Math.floor(Number(rawNextCount));
    if (!Number.isFinite(parsed) || parsed < MIN_COLS) return;

    setGrid((prev) => {
      const updated = recomputeGrid(
        prev.map((row, rIdx) => {
          if (rIdx !== rowIndex) return row;
          if (parsed === row.seats.length) return row;

          if (parsed < row.seats.length) {
            return { ...row, seats: row.seats.slice(0, parsed) };
          }

          const rowTier = getRowPrimaryTier(row) || "standard";
          const extra = Array.from(
            { length: parsed - row.seats.length },
            (_, i) => ({
              seatCode: null,
              colIndex: row.seats.length + i,
              number: null,
              type: rowTier,
              status: "available",
            })
          );
          return { ...row, seats: [...row.seats, ...extra] };
        })
      );

      const newMax = updated.reduce(
        (max, r) => Math.max(max, r.seats.length),
        MIN_COLS
      );
      setColsInput(String(newMax));
      return updated;
    });
  };

  // Paint ONLY the clicked single seat
  const handlePaintCell = (rowIndex, colIndex) => {
    setGrid((prev) =>
      recomputeGrid(
        prev.map((row, rIdx) => {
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
        })
      )
    );
  };

  // Quick-fill whole row when clicking row letter
  const handlePaintRow = (rowIndex) => {
    setGrid((prev) =>
      recomputeGrid(
        prev.map((row, rIdx) => {
          if (rIdx !== rowIndex) return row;
          return {
            ...row,
            seats: row.seats.map((seat) => {
              if (ROW_LEVEL_TIERS.has(activeTool) && seat.type === "gap") {
                return seat;
              }
              return {
                ...seat,
                type: activeTool,
                status: resolveSeatStatus(activeTool, seat.status),
              };
            }),
          };
        })
      )
    );
  };

  // Quick-fill whole column (skips rows shorter than colIndex)
  const handlePaintColumn = (colIndex) => {
    setGrid((prev) =>
      recomputeGrid(
        prev.map((row) => {
          if (colIndex >= row.seats.length) return row;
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
        })
      )
    );
  };

  // Drag & Drop Complete Row
  const handleRowDragStart = (e, rowIndex) => {
    setDragRowIdx(rowIndex);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", `row:${rowIndex}`);

    const rowEl = e.currentTarget.closest(".fz-seat-row");
    if (rowEl && e.dataTransfer.setDragImage) {
      const rect = rowEl.getBoundingClientRect();
      e.dataTransfer.setDragImage(
        rowEl,
        Math.min(40, rect.width / 4),
        rect.height / 2
      );
    }
  };

  const handleRowDragOver = (e, rowIndex) => {
    if (dragRowIdx === null) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverRowIdx !== rowIndex) {
      setDragOverRowIdx(rowIndex);
    }
  };

  const handleRowDrop = (e, targetRowIdx) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData("text/plain");
    const sourceIdx =
      dragRowIdx !== null
        ? dragRowIdx
        : raw.startsWith("row:")
        ? Number(raw.slice(4))
        : null;

    setDragRowIdx(null);
    setDragOverRowIdx(null);

    if (
      sourceIdx === null ||
      Number.isNaN(sourceIdx) ||
      sourceIdx === targetRowIdx
    ) {
      return;
    }

    setGrid((prev) => recomputeGrid(reorderArray(prev, sourceIdx, targetRowIdx)));
    toast.info("Row moved & renumbered (A–Z).");
  };

  const handleRowDragEnd = () => {
    setDragRowIdx(null);
    setDragOverRowIdx(null);
  };

  // Drag & Drop Column (safely skips rows shorter than either column index)
  const handleColDrop = (e, targetColIdx) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData("text/plain");
    const sourceIdx =
      dragColIdx !== null
        ? dragColIdx
        : raw.startsWith("col:")
        ? Number(raw.slice(4))
        : null;

    setDragColIdx(null);
    setDragOverColIdx(null);

    if (
      sourceIdx === null ||
      Number.isNaN(sourceIdx) ||
      sourceIdx === targetColIdx
    ) {
      return;
    }

    const maxRequiredLen = Math.max(sourceIdx, targetColIdx) + 1;
    setGrid((prev) =>
      recomputeGrid(
        prev.map((row) => {
          if (row.seats.length < maxRequiredLen) return row;
          return {
            ...row,
            seats: reorderArray(row.seats, sourceIdx, targetColIdx),
          };
        })
      )
    );
    toast.info("Column moved & seats renumbered.");
  };

  const handleAddRow = () => {
    if (grid.length >= MAX_ROWS) {
      toast.warning(`Maximum ${MAX_ROWS} rows (A–Z) allowed per screen.`);
      return;
    }

    setGrid((prev) => {
      const nextIndex = prev.length;
      const lastRow = prev[prev.length - 1];
      const refSeats = lastRow?.seats || [];
      const rowCols = refSeats.length > 0 ? refSeats.length : counts.maxCols;
      const rowTier = lastRow
        ? getRowPrimaryTier(lastRow) || "standard"
        : "standard";

      const seats = Array.from({ length: rowCols }, (__, cIdx) => {
        const isGap = refSeats[cIdx]?.type === "gap";
        return {
          seatCode: null,
          colIndex: cIdx,
          number: null,
          type: isGap ? "gap" : rowTier,
          status: isGap ? "gap" : "available",
        };
      });

      const updated = recomputeGrid([
        ...prev,
        { rowLabel: getRowLabel(nextIndex), rowIndex: nextIndex, seats },
      ]);
      setRowsInput(String(updated.length));
      return updated;
    });
  };

  // Insert a new row directly below any existing row (inherits that row's length)
  const handleInsertRowAfter = (rowIndex) => {
    if (grid.length >= MAX_ROWS) {
      toast.warning(`Maximum ${MAX_ROWS} rows (A–Z) allowed per screen.`);
      return;
    }

    setGrid((prev) => {
      const refRow = prev[rowIndex];
      const refSeats = refRow?.seats || [];
      const rowCols = refSeats.length > 0 ? refSeats.length : counts.maxCols;
      const rowTier = refRow
        ? getRowPrimaryTier(refRow) || "standard"
        : "standard";

      const newSeats = Array.from({ length: rowCols }, (__, cIdx) => {
        const isGap = refSeats[cIdx]?.type === "gap";
        return {
          seatCode: null,
          colIndex: cIdx,
          number: null,
          type: isGap ? "gap" : rowTier,
          status: isGap ? "gap" : "available",
        };
      });

      const next = [...prev];
      next.splice(rowIndex + 1, 0, {
        rowLabel: getRowLabel(rowIndex + 1),
        rowIndex: rowIndex + 1,
        seats: newSeats,
      });

      const updated = recomputeGrid(next);
      setRowsInput(String(updated.length));
      return updated;
    });
  };

  const handleRemoveRow = (rowIndex) => {
    if (grid.length <= 2) {
      toast.warning("Keep at least two rows in an auditorium.");
      return;
    }
    setGrid((prev) => {
      const updated = recomputeGrid(prev.filter((_, idx) => idx !== rowIndex));
      const newMax = updated.reduce(
        (max, r) => Math.max(max, r.seats.length),
        MIN_COLS
      );
      setRowsInput(String(updated.length));
      setColsInput(String(newMax));
      return updated;
    });
  };

  const handleRenumber = () => {
    setGrid((prev) => recomputeGrid(prev));
    toast.info("Rows & seats renumbered sequentially.");
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Reset this screen layout to the default grid?"
    );
    if (!confirmed) return;
    setRowsInput("8");
    setColsInput("12");
    setGrid(buildInitialGrid(8, 12));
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

      const normalizedGrid = recomputeGrid(grid);
      const maxCols = normalizedGrid.reduce(
        (max, row) => Math.max(max, row.seats.length),
        MIN_COLS
      );

      const payload = {
        rows: normalizedGrid.length,
        cols: maxCols,
        categories: normalizedCategories,
        grid: normalizedGrid,
      };

      const res = await saveScreenSeatLayout(screenId, payload);
      toast.success(
        res?.message || `Layout saved (${res?.data?.totalSeats} seats).`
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
          fullScreen={false}
          message="Loading seat layout designer..."
          tip=""
        />
      </div>
    );
  }

  const screenBar = (
    <div className={`fz-screen-bar ${screenPosTop ? "" : "is-bottom"}`}>
      <div className="fz-screen-curve" />
      <div className="fz-screen-text">
        SCREEN ({screenPosTop ? "TOP / FRONT" : "BOTTOM"})
      </div>
    </div>
  );

  // Price divider renders only when row tier changes (never for Wheelchair)
  const rowsWithDivider = grid.reduce((acc, row) => {
    const tier = getRowPrimaryTier(row);
    const prevTier = acc.length > 0 ? acc[acc.length - 1].tier : null;
    const showDivider = Boolean(tier && tier !== prevTier);
    acc.push({ row, tier, showDivider });
    return acc;
  }, []);

  return (
    <div className="fz-page-enter">
      {/* Page Head */}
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
                {screen?.name || "Layout"}
              </li>
            </ol>
          </nav>
          <h1 className="fz-h2 mb-1">Visual Seat Layout Designer</h1>
          <p className="fz-meta mb-0">
            Supports rows <strong>A–Z (26)</strong> and any <strong>N</strong>{" "}
            columns per row. Drag the <strong>⋮⋮</strong> handle to move a
            complete row, edit columns with <strong>− [N] +</strong>, or click{" "}
            <strong>+</strong> to insert a row between any two rows.
          </p>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2 flex-shrink-0">
          {allScreens.length > 1 && (
            <select
              className="form-select fz-input"
              style={{ width: "auto", minWidth: "160px" }}
              value={screenId}
              onChange={(e) =>
                navigate(`/theater-admin/screens/${e.target.value}/layout`)
              }
            >
              {allScreens.map((sc) => (
                <option key={sc._id} value={sc._id}>
                  {sc.name} (#{sc.screenNumber})
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            className="fz-btn-outline-purple fz-btn-sm"
            onClick={() => setPreviewOpen(true)}
          >
            <Eye size={15} aria-hidden="true" />
            <span>Preview</span>
          </button>

          <button
            type="button"
            className="fz-btn-primary fz-btn-sm"
            disabled={saving}
            onClick={handleSave}
          >
            <Check size={15} aria-hidden="true" />
            <span>{saving ? "Saving..." : "Save Layout"}</span>
          </button>
        </div>
      </div>

      {/* Top Paint Brush + Row & Column Controls */}
      <div className="fz-surface p-3 p-md-4 mb-4">
        <div className="d-flex justify-content-between align-items-end flex-wrap gap-3">
          <div>
            <div className="fz-xs mb-2 fw-bold text-uppercase">
              Seat Paint Brush
            </div>
            <div className="d-flex gap-2 flex-wrap">
              {TOOLS.map((tool) => (
                <button
                  key={tool.key}
                  type="button"
                  className={
                    activeTool === tool.key
                      ? "fz-btn-primary fz-btn-sm"
                      : "fz-btn-secondary fz-btn-sm"
                  }
                  onClick={() => setActiveTool(tool.key)}
                >
                  <span
                    className="fz-tool-swatch"
                    style={{ background: tool.swatch }}
                  />
                  <span>{tool.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="d-flex gap-2 flex-wrap align-items-end">
            <form
              onSubmit={handleApplyDimensions}
              className="d-flex align-items-end gap-2"
            >
              <div>
                <label className="fz-xs fw-bold text-uppercase d-block mb-1">
                  Rows (A–Z)
                </label>
                <input
                  type="number"
                  min={MIN_ROWS}
                  max={MAX_ROWS}
                  className="form-control form-control-sm fz-input"
                  style={{ width: "72px" }}
                  value={rowsInput}
                  onChange={(e) => setRowsInput(e.target.value)}
                />
              </div>
              <div>
                <label className="fz-xs fw-bold text-uppercase d-block mb-1">
                  All Cols (N)
                </label>
                <input
                  type="number"
                  min={MIN_COLS}
                  className="form-control form-control-sm fz-input"
                  style={{ width: "78px" }}
                  value={colsInput}
                  onChange={(e) => setColsInput(e.target.value)}
                />
              </div>
              <button type="submit" className="fz-btn-outline-purple fz-btn-sm">
                Apply Grid
              </button>
            </form>

            <button
              type="button"
              className="fz-btn-secondary fz-btn-sm"
              onClick={handleAddRow}
            >
              <Plus size={14} aria-hidden="true" />
              <span>Add Row</span>
            </button>
            <button
              type="button"
              className="fz-btn-secondary fz-btn-sm"
              onClick={() => setScreenPosTop((prev) => !prev)}
            >
              <Layers size={14} aria-hidden="true" />
              <span>Flip Screen ({screenPosTop ? "Top" : "Bottom"})</span>
            </button>
            <button
              type="button"
              className="fz-btn-secondary fz-btn-sm"
              onClick={handleRenumber}
            >
              <SlidersHorizontal size={14} aria-hidden="true" />
              <span>Renumber</span>
            </button>
            <button
              type="button"
              className="fz-btn-ghost fz-btn-sm"
              style={{ color: "var(--fz-error)" }}
              onClick={handleReset}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-Column Designer Grid */}
      <div className="fz-seat-layout-grid">
        {/* Left: Seat Canvas */}
        <div className="fz-seat-canvas">
          {screenPosTop && screenBar}

          <div className="fz-seat-scroll">
            <div className="fz-seat-grid-inner">
              {/* Draggable & Clickable Column Headers */}
              <div className="fz-col-header-row">
                <span className="fz-col-spacer-left" />
                {Array.from({ length: counts.maxCols }, (_, cIdx) => (
                  <button
                    key={cIdx}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", `col:${cIdx}`);
                      setDragColIdx(cIdx);
                    }}
                    onDragOver={(e) => {
                      if (dragColIdx === null) return;
                      e.preventDefault();
                      setDragOverColIdx(cIdx);
                    }}
                    onDragLeave={() => setDragOverColIdx(null)}
                    onDrop={(e) => handleColDrop(e, cIdx)}
                    onDragEnd={() => {
                      setDragColIdx(null);
                      setDragOverColIdx(null);
                    }}
                    onClick={() => handlePaintColumn(cIdx)}
                    className={`fz-col-label-btn ${
                      dragOverColIdx === cIdx ? "is-col-drag-over" : ""
                    }`}
                    title={`Drag to move column ${cIdx + 1}, or click to paint column as ${activeTool}`}
                  >
                    {cIdx + 1}
                  </button>
                ))}
                <span className="fz-col-spacer-right" />
              </div>

              {rowsWithDivider.map(({ row, tier, showDivider }) => {
                const rowStats = counts.perRow[row.rowIndex];
                return (
                  <div key={row.rowLabel}>
                    {/* Price Tag Banner (never shown for Wheelchair Tier) */}
                    {showDivider && tier && categories[tier] && (
                      <div className="fz-tier-divider">
                        <span className="fz-tier-divider-label">
                          {categories[tier].label} · ₹
                          {categories[tier].basePrice || 0}
                        </span>
                      </div>
                    )}

                    <div
                      className={`fz-seat-row ${
                        dragRowIdx === row.rowIndex ? "is-row-dragging" : ""
                      } ${
                        dragOverRowIdx === row.rowIndex &&
                        dragRowIdx !== null &&
                        dragRowIdx !== row.rowIndex
                          ? dragRowIdx < row.rowIndex
                            ? "is-row-drop-below"
                            : "is-row-drop-above"
                          : ""
                      }`}
                      onDragOver={(e) => handleRowDragOver(e, row.rowIndex)}
                      onDrop={(e) => handleRowDrop(e, row.rowIndex)}
                    >
                      {/* Full-row drag handle + row letter */}
                      <div
                        draggable
                        onDragStart={(e) => handleRowDragStart(e, row.rowIndex)}
                        onDragEnd={handleRowDragEnd}
                        className="fz-row-drag-group"
                        title={`Drag to move complete row ${row.rowLabel}`}
                      >
                        <span className="fz-row-grip" aria-hidden="true">
                          <GripVertical size={13} />
                        </span>
                        <button
                          type="button"
                          className="fz-seat-row-label"
                          title={`Click to paint row ${row.rowLabel} as ${activeTool}, or drag handle to move`}
                          onClick={() => handlePaintRow(row.rowIndex)}
                        >
                          {row.rowLabel}
                        </button>
                      </div>

                      {row.seats.map((seat) => {
                        if (seat.type === "gap") {
                          return (
                            <button
                              key={`${row.rowLabel}-${seat.colIndex}`}
                              type="button"
                              className="fz-seat is-aisle-gap"
                              title={`Row ${row.rowLabel}, Col ${seat.colIndex + 1} — Walking area`}
                              onClick={() =>
                                handlePaintCell(row.rowIndex, seat.colIndex)
                              }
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
                            key={`${row.rowLabel}-${seat.colIndex}`}
                            type="button"
                            className={`fz-seat ${typeCls}`}
                            title={`${seat.seatCode} · Col ${seat.colIndex + 1} (${seat.type} • ${seat.status})`}
                            onClick={() =>
                              handlePaintCell(row.rowIndex, seat.colIndex)
                            }
                          >
                            {seat.type === "wheelchair" ? (
                              <Accessibility size={13} aria-hidden="true" />
                            ) : (
                              seat.number
                            )}
                          </button>
                        );
                      })}

                      {/* Per-row custom column/seat controls + Insert / Delete */}
                      <div className="fz-row-actions">
                        <div
                          className="fz-row-col-ctrl"
                          title={`Row ${row.rowLabel}: ${row.seats.length} slots (${rowStats?.activeInRow ?? 0} bookable)`}
                        >
                          <button
                            type="button"
                            className="fz-row-col-btn"
                            disabled={row.seats.length <= MIN_COLS}
                            aria-label={`Remove a column from row ${row.rowLabel}`}
                            onClick={() =>
                              handleResizeRowCols(
                                row.rowIndex,
                                row.seats.length - 1
                              )
                            }
                          >
                            <Minus size={11} aria-hidden="true" />
                          </button>
                          <input
                            type="number"
                            min={MIN_COLS}
                            className="fz-row-col-input tabular-nums"
                            aria-label={`Column count for row ${row.rowLabel}`}
                            value={row.seats.length}
                            onChange={(e) =>
                              handleResizeRowCols(row.rowIndex, e.target.value)
                            }
                          />
                          <button
                            type="button"
                            className="fz-row-col-btn"
                            aria-label={`Add a column to row ${row.rowLabel}`}
                            onClick={() =>
                              handleResizeRowCols(
                                row.rowIndex,
                                row.seats.length + 1
                              )
                            }
                          >
                            <Plus size={11} aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          className="fz-seat-row-add"
                          title={`Insert new row below ${row.rowLabel}`}
                          aria-label={`Insert row below ${row.rowLabel}`}
                          onClick={() => handleInsertRowAfter(row.rowIndex)}
                        >
                          <Plus size={13} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="fz-seat-row-del"
                          title={`Remove row ${row.rowLabel} (auto-renumbers rows)`}
                          aria-label={`Remove row ${row.rowLabel}`}
                          onClick={() => handleRemoveRow(row.rowIndex)}
                        >
                          <X size={13} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {!screenPosTop && screenBar}

          {/* Legend */}
          <div className="fz-seat-legend">
            <span className="fz-legend-item">
              <span
                className="fz-legend-box"
                style={{ background: "var(--fz-surface)" }}
              />
              Standard ({counts.standard})
            </span>
            <span className="fz-legend-item">
              <span
                className="fz-legend-box"
                style={{ background: "#EFE7FF", borderColor: "#C6B2F8" }}
              />
              Premium ({counts.premium})
            </span>
            <span className="fz-legend-item">
              <span
                className="fz-legend-box"
                style={{
                  background: "var(--fz-yellow-soft)",
                  borderColor: "var(--fz-yellow)",
                }}
              />
              Recliner ({counts.recliner})
            </span>
            <span className="fz-legend-item">
              <span
                className="fz-legend-box"
                style={{ background: "#E6F4F1", borderColor: "#A5D8CB" }}
              />
              Wheelchair ({counts.wheelchair})
            </span>
            <span className="fz-legend-item">
              <span
                className="fz-legend-box"
                style={{ background: "#F3F2F8" }}
              />
              Disabled ({counts.disabled})
            </span>
            <span className="fz-legend-item">
              <span
                className="fz-legend-box"
                style={{
                  background: "transparent",
                  borderStyle: "dashed",
                }}
              />
              Walking Area ({counts.walkingAreas})
            </span>
          </div>
        </div>

        {/* Right: Pricing & Capacity Sidebar */}
        <aside className="d-flex flex-column gap-4">
          <div className="fz-surface p-3 p-md-4">
            <h2 className="h6 fw-bold mb-3">Seat Pricing Tiers</h2>
            <div className="d-flex flex-column gap-3">
              {Object.entries(categories).map(([key, cat]) => (
                <div key={key}>
                  <label className="form-label small fw-medium mb-1">
                    {cat.label} Tier (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="10000"
                    className="form-control fz-input"
                    value={cat.basePrice}
                    onChange={(e) => handlePriceChange(key, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="fz-surface p-3 p-md-4">
            <h2 className="h6 fw-bold mb-3">Capacity Summary</h2>
            <div className="d-flex flex-column gap-2 fz-meta">
              <div className="d-flex justify-content-between">
                <span>Total Rows</span>
                <strong className="tabular-nums">{grid.length} / 26</strong>
              </div>
              <div className="d-flex justify-content-between">
                <span>Columns per Row</span>
                <strong className="tabular-nums">
                  {counts.isVariableWidth
                    ? `${counts.minCols}–${counts.maxCols}`
                    : counts.maxCols}
                </strong>
              </div>
              <div className="d-flex justify-content-between">
                <span>Active Bookable Seats</span>
                <strong
                  className="tabular-nums"
                  style={{ color: "var(--fz-purple)" }}
                >
                  {counts.activeSeats}
                </strong>
              </div>
              <div className="d-flex justify-content-between">
                <span>Disabled / Blocked</span>
                <strong className="tabular-nums">{counts.disabled}</strong>
              </div>
              <div className="d-flex justify-content-between">
                <span>Walking Area Slots</span>
                <strong className="tabular-nums">{counts.walkingAreas}</strong>
              </div>
              <div className="d-flex justify-content-between border-top pt-2 mt-1">
                <span>Total Installed Seats</span>
                <strong className="tabular-nums">{counts.totalSeats}</strong>
              </div>
            </div>

            {counts.perRow.length > 0 && (
              <div className="mt-3 pt-3 border-top">
                <div className="fz-xs fw-bold text-uppercase mb-2">
                  Seats by Row
                </div>
                <div className="fz-row-breakdown">
                  {counts.perRow.map((r) => (
                    <div key={r.rowLabel} className="fz-row-breakdown-chip">
                      <span className="fw-bold">{r.rowLabel}</span>
                      <span className="tabular-nums">
                        {r.activeInRow}/{r.slotCount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Moviegoer Preview Modal */}
      <SeatLayoutPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        screenName={screen?.name}
        grid={grid}
        categories={categories}
        counts={counts}
        screenPosTop={screenPosTop}
      />
    </div>
  );
}

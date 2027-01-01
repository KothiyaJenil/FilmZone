import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Accessibility, X } from "lucide-react";

const ROW_LEVEL_TIERS = new Set(["standard", "premium", "recliner"]);

const getRowPrimaryTier = (row) => {
  for (const seat of row.seats) {
    if (ROW_LEVEL_TIERS.has(seat.type)) return seat.type;
  }
  return null;
};

export default function SeatLayoutPreviewModal({
  open,
  onClose,
  screenName,
  grid = [],
  categories = {},
  counts = {},
  screenPosTop = true,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const rowsWithDivider = grid.reduce((acc, row) => {
    const tier = getRowPrimaryTier(row);
    const prevTier = acc.length > 0 ? acc[acc.length - 1].tier : null;
    const showDivider = Boolean(tier && tier !== prevTier);
    acc.push({ row, tier, showDivider });
    return acc;
  }, []);

  const screenBar = (
    <div className={ `fz-screen-bar ${ screenPosTop ? "" : "is-bottom" }` }>
      <div className="fz-screen-curve" />
      <div className="fz-screen-text">All eyes this way please</div>
    </div>
  );

  return createPortal(
    <div
      className="fz-preview-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={ `Seat layout preview for ${ screenName || "Screen" }` }
      onClick={ (e) => {
        if (e.target === e.currentTarget) onClose?.();
      } }
    >
      <div className="fz-preview-dialog">
        {/* Header */ }
        <div className="fz-preview-header">
          <div className="min-w-0">
            <h2 className="h5 fw-bold mb-0 text-truncate">
              { screenName || "Screen" } — Layout Preview
            </h2>
            <p className="fz-meta small mb-0">
              { grid.length } rows ·{ " " }
              { counts.isVariableWidth
                ? `${ counts.minCols }–${ counts.maxCols } cols`
                : `${ counts.maxCols || 0 } cols` }{ " " }
              ·{ " " }
              <strong style={ { color: "var(--fz-purple)" } }>
                { counts.activeSeats || 0 } bookable seats
              </strong>
            </p>
          </div>
          <button
            type="button"
            className="fz-btn-secondary fz-btn-sm px-2 ms-auto flex-shrink-0"
            aria-label="Close preview"
            onClick={ onClose }
          >
            <X size={ 16 } aria-hidden="true" />
          </button>
        </div>

        {/* Body */ }
        <div className="fz-preview-body">
          { screenPosTop && screenBar }

          <div className="fz-seat-scroll">
            <div className="fz-seat-grid-inner">
              { rowsWithDivider.map(({ row, tier, showDivider }) => (
                <div key={ row.rowLabel }>
                  { showDivider && tier && categories[tier] && (
                    <div className="fz-tier-divider">
                      <span className="fz-tier-divider-label">
                        { categories[tier].label } · ₹
                        { categories[tier].basePrice || 0 }
                      </span>
                    </div>
                  ) }

                  <div className="fz-seat-row fz-preview-row">
                    <span className="fz-preview-row-label">{ row.rowLabel }</span>

                    { row.seats.map((seat) => {
                      if (seat.type === "gap") {
                        return (
                          <span
                            key={ `${ row.rowLabel }-${ seat.colIndex }` }
                            className="fz-preview-gap"
                            aria-hidden="true"
                          />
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
                        <span
                          key={ `${ row.rowLabel }-${ seat.colIndex }` }
                          className={ `fz-seat fz-preview-seat ${ typeCls }` }
                          title={ `${ seat.seatCode } (${ seat.type }${ categories[seat.type]
                              ? ` · ₹${ categories[seat.type].basePrice || 0 }`
                              : ""
                            })` }
                        >
                          { seat.type === "wheelchair" ? (
                            <Accessibility size={ 13 } aria-hidden="true" />
                          ) : (
                            seat.number
                          ) }
                        </span>
                      );
                    }) }

                    <span className="fz-preview-row-label">{ row.rowLabel }</span>
                  </div>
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
              Standard · ₹{ categories.standard?.basePrice ?? 180 } (
              { counts.standard || 0 })
            </span>
            <span className="fz-legend-item">
              <span
                className="fz-legend-box"
                style={ { background: "#EFE7FF", borderColor: "#C6B2F8" } }
              />
              Premium · ₹{ categories.premium?.basePrice ?? 280 } (
              { counts.premium || 0 })
            </span>
            <span className="fz-legend-item">
              <span
                className="fz-legend-box"
                style={ {
                  background: "var(--fz-yellow-soft)",
                  borderColor: "var(--fz-yellow)",
                } }
              />
              Recliner · ₹{ categories.recliner?.basePrice ?? 450 } (
              { counts.recliner || 0 })
            </span>
            <span className="fz-legend-item">
              <span
                className="fz-legend-box"
                style={ { background: "#E6F4F1", borderColor: "#A5D8CB" } }
              />
              Wheelchair ({ counts.wheelchair || 0 })
            </span>
            { (counts.disabled || 0) > 0 && (
              <span className="fz-legend-item">
                <span
                  className="fz-legend-box"
                  style={ { background: "#F3F2F8" } }
                />
                Unavailable ({ counts.disabled })
              </span>
            ) }
          </div>
        </div>

        {/* Footer */ }
        <div className="fz-preview-footer">
          <span className="fz-xs">
            Preview reflects your unsaved changes as moviegoers will see them.
          </span>
          <button
            type="button"
            className="fz-btn-primary fz-btn-sm"
            onClick={ onClose }
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

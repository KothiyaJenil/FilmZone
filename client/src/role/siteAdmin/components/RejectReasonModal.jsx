import { useEffect, useState } from "react";
import { AlertTriangle, X } from "lucide-react";

export default function RejectReasonModal({
  open,
  theaterName = "",
  title = "Reject Application",
  description = "",
  label = "Rejection Reason *",
  placeholder = "e.g., Missing valid cinema license or incomplete address details.",
  confirmText = "Confirm Reject",
  submittingText = "Rejecting...",
  submitting = false,
  onClose,
  onConfirm,
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !submitting) onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setError("Please enter a reason.");
      return;
    }
    onConfirm?.(trimmed);
  };

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3 fz-fade-in"
      style={{
        zIndex: 1080,
        backgroundColor: "color-mix(in srgb, var(--bs-black) 50%, transparent)",
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="reason-modal-title"
      onClick={() => {
        if (!submitting) onClose?.();
      }}
    >
      <div
        className="fz-surface w-100 fz-slide-up overflow-hidden"
        style={{
          maxWidth: "460px",
          borderRadius: "var(--fz-radius-lg)",
          boxShadow: "var(--fz-shadow-lg)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="d-flex align-items-center justify-content-between gap-2 px-4 py-3 border-bottom"
          style={{ borderColor: "var(--fz-border)" }}
        >
          <div className="d-flex align-items-center gap-2">
            <span
              className="d-inline-flex align-items-center justify-content-center flex-shrink-0"
              style={{
                width: "34px",
                height: "34px",
                borderRadius: "var(--fz-radius-sm)",
                backgroundColor: "var(--fz-error-soft)",
                color: "var(--fz-error)",
              }}
            >
              <AlertTriangle size={18} aria-hidden="true" />
            </span>
            <h2 id="reason-modal-title" className="h6 fw-bold mb-0">
              {title}
            </h2>
          </div>

          <button
            type="button"
            className="fz-btn-ghost fz-btn-sm p-1"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            style={{ minWidth: "36px", minHeight: "36px" }}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="p-4">
            <p className="fz-meta mb-3">
              {description || (
                <>
                  Provide a clear reason for{" "}
                  <strong style={{ color: "var(--fz-text)" }}>
                    {theaterName}
                  </strong>
                  . This reason will be emailed to the applicant.
                </>
              )}
            </p>

            <label
              htmlFor="reason-input"
              className="form-label small fw-semibold mb-1"
            >
              {label}
            </label>
            <textarea
              id="reason-input"
              rows="3"
              className={`form-control ${error ? "is-invalid" : ""}`}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError("");
              }}
              placeholder={placeholder}
              disabled={submitting}
              autoFocus
            />
            {error && <div className="invalid-feedback">{error}</div>}
          </div>

          <div
            className="d-flex flex-wrap justify-content-end gap-2 px-4 py-3 border-top"
            style={{
              backgroundColor: "var(--fz-surface-alt)",
              borderColor: "var(--fz-border)",
            }}
          >
            <button
              type="button"
              className="fz-btn-secondary fz-btn-sm"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-sm fw-semibold px-3"
              disabled={submitting}
              style={{
                minHeight: "34px",
                backgroundColor: "var(--fz-error)",
                color: "var(--bs-white)",
                border: "1px solid var(--fz-error)",
                borderRadius: "var(--fz-radius-btn)",
              }}
            >
              {submitting ? submittingText : confirmText}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

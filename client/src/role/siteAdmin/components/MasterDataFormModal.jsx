import { useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export default function MasterDataFormModal({
  open,
  existing = null,
  singularLabel,
  hasCode = false,
  namePlaceholder = "",
  secondaryPlaceholder = "",
  submitting = false,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(() => ({
    name: existing?.name || "",
    code: existing?.code || "",
    description: existing?.description || "",
    isActive: existing?.isActive ?? true,
  }));

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      isActive: Boolean(form.isActive),
    };
    if (hasCode) {
      payload.code = form.code.trim().toLowerCase();
    } else {
      payload.description = form.description.trim();
    }
    if (existing?._id) payload.id = existing._id;
    onSubmit(payload);
  };

  return createPortal(
    <div
      className="modal d-block"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(10, 8, 18, 0.62)",
        backdropFilter: "blur(4px)",
        zIndex: 2000,
      }}
      onClick={() => {
        if (!submitting) onClose?.();
      }}
    >
      <div
        className="modal-dialog modal-dialog-centered"
        onClick={(e) => e.stopPropagation()}
      >
        <form
          onSubmit={handleSubmit}
          className="modal-content border shadow-lg"
          style={{
            backgroundColor: "var(--fz-surface)",
            borderColor: "var(--fz-border)",
            color: "var(--fz-text)",
            borderRadius: "16px",
          }}
        >
          <div
            className="modal-header justify-content-between border-bottom"
            style={{ borderColor: "var(--fz-border)" }}
          >
            <h5 className="modal-title fw-bold mb-0">
              {existing ? `Edit ${singularLabel}` : `Add ${singularLabel}`}
            </h5>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              aria-label="Close"
              className="d-inline-flex align-items-center justify-content-center rounded-3 border ms-auto"
              style={{
                width: "34px",
                height: "34px",
                padding: 0,
                backgroundColor: "var(--fz-surface-alt)",
                borderColor: "var(--fz-border)",
                color: "var(--fz-text-secondary)",
              }}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="modal-body d-flex flex-column gap-3">
            <div>
              <label className="form-label small fw-semibold mb-1">
                {singularLabel} Name *
              </label>
              <input
                type="text"
                autoFocus
                className="form-control fz-input"
                placeholder={namePlaceholder}
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                disabled={submitting}
                required
              />
            </div>

            {hasCode ? (
              <div>
                <label className="form-label small fw-semibold mb-1">
                  ISO Code *
                </label>
                <input
                  type="text"
                  maxLength={10}
                  className="form-control fz-input font-monospace text-lowercase"
                  placeholder={secondaryPlaceholder || "e.g., hi, en, gu"}
                  value={form.code}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, code: e.target.value }))
                  }
                  disabled={submitting}
                  required
                />
              </div>
            ) : (
              <div>
                <label className="form-label small fw-semibold mb-1">
                  Description <span className="fz-xs fw-normal">(Optional)</span>
                </label>
                <textarea
                  rows="3"
                  className="form-control fz-input"
                  placeholder={secondaryPlaceholder}
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  disabled={submitting}
                />
              </div>
            )}

            <label className="d-flex align-items-center justify-content-between gap-2 mb-0">
              <div>
                <div className="small fw-semibold">Active Status</div>
                <div className="fz-xs">
                  Inactive items are hidden from new movie selections
                </div>
              </div>
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm((p) => ({ ...p, isActive: e.target.checked }))
                }
                disabled={submitting}
                style={{
                  width: "17px",
                  height: "17px",
                  accentColor: "var(--fz-purple)",
                }}
              />
            </label>
          </div>

          <div
            className="modal-footer border-top"
            style={{ borderColor: "var(--fz-border)" }}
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
              className="fz-btn-primary fz-btn-sm"
              disabled={submitting}
            >
              {submitting
                ? "Saving..."
                : existing
                ? "Save Changes"
                : `Add ${singularLabel}`}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

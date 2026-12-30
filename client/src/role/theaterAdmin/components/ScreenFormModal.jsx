import { useState } from "react";
import { X } from "lucide-react";

const FORMAT_OPTIONS = ["2D", "3D", "IMAX", "IMAX 3D", "4DX", "Dolby Cinema"];
const SOUND_OPTIONS = [
  "Dolby Digital",
  "Dolby Atmos",
  "DTS:X",
  "7.1 Surround",
  "5.1 Surround",
];

export default function ScreenFormModal({
  open,
  existing = null,
  maxScreens = 1,
  nextAvailableNumber = 1,
  submitting = false,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(() => ({
    screenNumber: existing?.screenNumber ?? nextAvailableNumber,
    name: existing?.name || `Screen ${ nextAvailableNumber }`,
    formats:
      Array.isArray(existing?.formats) && existing.formats.length > 0
        ? existing.formats
        : ["2D"],
    soundSystem: existing?.soundSystem || "Dolby Digital",
    status: existing?.status || "active",
  }));

  if (!open) return null;

  const toggleFormat = (fmt) => {
    setForm((prev) => {
      const exists = prev.formats.includes(fmt);
      if (exists && prev.formats.length === 1) return prev;
      return {
        ...prev,
        formats: exists
          ? prev.formats.filter((item) => item !== fmt)
          : [...prev.formats, fmt],
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      screenNumber: Number(form.screenNumber),
      name: form.name.trim(),
      formats: form.formats,
      soundSystem: form.soundSystem,
      status: form.status,
    };
    if (existing?._id) {
      payload.id = existing._id;
    }
    onSubmit(payload);
  };

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      role="dialog"
      style={ { backgroundColor: "rgba(0, 0, 0, 0.55)", zIndex: 1060 } }
      onClick={ onClose }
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
            <h5 className="modal-title fw-semibold mb-0">
              { existing ? `Edit ${ existing.name }` : "Add New Screen" }
            </h5>
            <button
              type="button"
              className="fz-btn-ghost btn-sm border-0 p-1"
              onClick={ onClose }
              disabled={ submitting }
              aria-label="Close"
            >
              <X size={ 18 } aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={ handleSubmit }>
            <div className="modal-body d-flex flex-column gap-3">
              <div className="row g-3">
                <div className="col-sm-4">
                  <label className="form-label small fw-medium">Screen #</label>
                  <input
                    type="number"
                    min="1"
                    max={ maxScreens > 0 ? maxScreens : undefined }
                    className="form-control fz-input"
                    value={ form.screenNumber }
                    onChange={ (e) =>
                      setForm((prev) => ({
                        ...prev,
                        screenNumber: e.target.value,
                      }))
                    }
                    required
                  />
                </div>

                <div className="col-sm-8">
                  <label className="form-label small fw-medium">
                    Screen Name
                  </label>
                  <input
                    type="text"
                    className="form-control fz-input"
                    placeholder="e.g. Screen 1 - IMAX"
                    value={ form.name }
                    onChange={ (e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    required
                  />
                </div>
              </div>

              <div>
                <label className="form-label small fw-medium d-block">
                  Supported Formats
                </label>
                <div className="d-flex flex-wrap gap-2">
                  { FORMAT_OPTIONS.map((fmt) => {
                    const active = form.formats.includes(fmt);
                    return (
                      <button
                        key={ fmt }
                        type="button"
                        onClick={ () => toggleFormat(fmt) }
                        className={
                          active
                            ? "fz-btn-primary fz-btn-sm"
                            : "fz-btn-outline-purple fz-btn-sm"
                        }
                      >
                        { fmt }
                      </button>
                    );
                  }) }
                </div>
              </div>

              <div className="row g-3">
                <div className="col-sm-6">
                  <label className="form-label small fw-medium">
                    Sound System
                  </label>
                  <select
                    className="form-select fz-input"
                    value={ form.soundSystem }
                    onChange={ (e) =>
                      setForm((prev) => ({
                        ...prev,
                        soundSystem: e.target.value,
                      }))
                    }
                  >
                    { SOUND_OPTIONS.map((sound) => (
                      <option key={ sound } value={ sound }>
                        { sound }
                      </option>
                    )) }
                  </select>
                </div>

                <div className="col-sm-6">
                  <label className="form-label small fw-medium">Status</label>
                  <select
                    className="form-select fz-input"
                    value={ form.status }
                    onChange={ (e) =>
                      setForm((prev) => ({ ...prev, status: e.target.value }))
                    }
                  >
                    <option value="active">Active</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="inactive">Inactive</option>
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
                className="fz-btn-ghost fz-btn-sm"
                onClick={ onClose }
                disabled={ submitting }
              >
                Cancel
              </button>
              <button
                type="submit"
                className="fz-btn-primary fz-btn-sm"
                disabled={ submitting }
              >
                { submitting
                  ? "Saving..."
                  : existing
                    ? "Save Changes"
                    : "Create Screen" }
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

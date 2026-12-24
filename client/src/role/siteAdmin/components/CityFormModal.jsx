import { useEffect, useState } from "react";
import { MapPin, Plus, X } from "lucide-react";

const NEW_STATE_VALUE = "__new__";

function buildInitialState(existing, availableStates) {
  const existingState = existing?.state ?? "";

  if (availableStates.length === 0) {
    return {
      selectedState: NEW_STATE_VALUE,
      newStateName: existingState,
      cityInput: existing?.name ?? "",
      cities: [],
      status: existing?.status === "inactive" ? "inactive" : "active",
    };
  }

  const matched = availableStates.find(
    (s) => s.toLowerCase() === existingState.toLowerCase()
  );

  return {
    selectedState: existingState ? matched || NEW_STATE_VALUE : "",
    newStateName: existingState && !matched ? existingState : "",
    cityInput: existing?.name ?? "",
    cities: [],
    status: existing?.status === "inactive" ? "inactive" : "active",
  };
}

export default function CityFormModal({
  open,
  existing = null,
  availableStates = [],
  submitting = false,
  onClose,
  onSubmit,
}) {
  const isEdit = Boolean(existing);
  const [form, setForm] = useState(() =>
    buildInitialState(existing, availableStates)
  );
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !submitting) onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const isAddingNewState = form.selectedState === NEW_STATE_VALUE;
  const resolvedStateName = isAddingNewState
    ? form.newStateName.trim()
    : form.selectedState.trim();

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleStateSelectChange = (e) => {
    const val = e.target.value;
    setForm((prev) => ({
      ...prev,
      selectedState: val,
      newStateName: val === NEW_STATE_VALUE ? prev.newStateName : "",
    }));
    clearError("stateName");
  };

  const handleAddCityChip = () => {
    const trimmed = form.cityInput.trim();
    if (!trimmed) {
      setErrors((prev) => ({ ...prev, cities: "Enter a city name first." }));
      return;
    }

    const exists = form.cities.some(
      (c) => c.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      setErrors((prev) => ({
        ...prev,
        cities: `"${trimmed}" is already added.`,
      }));
      return;
    }

    setForm((prev) => ({
      ...prev,
      cities: [...prev.cities, trimmed],
      cityInput: "",
    }));
    clearError("cities");
  };

  const handleRemoveCityChip = (cityToRemove) => {
    setForm((prev) => ({
      ...prev,
      cities: prev.cities.filter((c) => c !== cityToRemove),
    }));
  };

  const handleCityKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddCityChip();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!resolvedStateName) {
      nextErrors.stateName = isAddingNewState
        ? "Enter the new state name."
        : 'Select a state or choose "+ Add New State".';
    }

    if (isEdit) {
      const cityTrimmed = form.cityInput.trim();
      if (!cityTrimmed) {
        nextErrors.cities = "City name is required.";
      }
      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors);
        return;
      }

      onSubmit?.({
        mode: "edit",
        id: existing?._id ?? existing?.id ?? null,
        name: cityTrimmed,
        state: resolvedStateName,
        status: form.status,
      });
      return;
    }

    const pendingCity = form.cityInput.trim();
    const finalCities = [...form.cities];
    if (
      pendingCity &&
      !finalCities.some((c) => c.toLowerCase() === pendingCity.toLowerCase())
    ) {
      finalCities.push(pendingCity);
    }

    if (finalCities.length === 0) {
      nextErrors.cities = "Add at least one city for this state.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit?.({
      mode: "create",
      state: resolvedStateName,
      cities: finalCities,
      status: form.status,
    });
  };

  const submitLabel = submitting
    ? "Saving..."
    : isEdit
    ? "Save Changes"
    : form.cities.length > 1
    ? `Add ${form.cities.length} Cities`
    : "Add City";

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3 fz-fade-in"
      style={{
        zIndex: 1080,
        backgroundColor: "color-mix(in srgb, var(--bs-black) 50%, transparent)",
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="city-modal-title"
      onClick={() => {
        if (!submitting) onClose?.();
      }}
    >
      <div
        className="fz-surface w-100 fz-slide-up"
        style={{
          maxWidth: "480px",
          borderRadius: "var(--fz-radius-lg)",
          boxShadow: "var(--fz-shadow-lg)",
          overflow: "hidden",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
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
                backgroundColor: "var(--fz-purple-soft)",
                color: "var(--fz-purple)",
              }}
            >
              <MapPin size={18} aria-hidden="true" />
            </span>
            <h2 id="city-modal-title" className="h6 fw-bold mb-0">
              {isEdit ? "Edit City" : "Add Cities by State"}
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

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="p-4 row g-3">
            {/* Step 1: Always-visible State dropdown + New State input */}
            <div className="col-12">
              <label
                htmlFor="city-state-select"
                className="form-label small fw-semibold mb-1"
              >
                State *
              </label>

              <select
                id="city-state-select"
                className={`form-select ${
                  !isAddingNewState && errors.stateName ? "is-invalid" : ""
                }`}
                value={form.selectedState}
                onChange={handleStateSelectChange}
                disabled={submitting}
              >
                <option value="">Select a state...</option>
                {availableStates.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
                <option value={NEW_STATE_VALUE}>+ Add New State</option>
              </select>

              {isAddingNewState && (
                <div className="mt-2 fz-fade-in">
                  <label htmlFor="city-state-new" className="visually-hidden">
                    New State Name
                  </label>
                  <input
                    id="city-state-new"
                    type="text"
                    className={`form-control ${
                      errors.stateName ? "is-invalid" : ""
                    }`}
                    value={form.newStateName}
                    onChange={(e) => {
                      setForm((prev) => ({
                        ...prev,
                        newStateName: e.target.value,
                      }));
                      clearError("stateName");
                    }}
                    placeholder="Enter new state name"
                    disabled={submitting}
                    autoFocus
                  />
                </div>
              )}

              {errors.stateName && (
                <div className="invalid-feedback d-block">
                  {errors.stateName}
                </div>
              )}
            </div>

            {/* Step 2: City Name(s) under that state */}
            <div className="col-12">
              <label
                htmlFor="city-name"
                className="form-label small fw-semibold mb-1"
              >
                {isEdit ? "City Name *" : "Cities in this State *"}
              </label>

              {isEdit ? (
                <input
                  id="city-name"
                  type="text"
                  className={`form-control ${errors.cities ? "is-invalid" : ""}`}
                  value={form.cityInput}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, cityInput: e.target.value }));
                    clearError("cities");
                  }}
                  placeholder="Enter city name"
                  disabled={submitting}
                />
              ) : (
                <>
                  <div className="d-flex gap-2">
                    <input
                      id="city-name"
                      type="text"
                      className={`form-control flex-grow-1 ${
                        errors.cities ? "is-invalid" : ""
                      }`}
                      value={form.cityInput}
                      onChange={(e) => {
                        setForm((prev) => ({
                          ...prev,
                          cityInput: e.target.value,
                        }));
                        clearError("cities");
                      }}
                      onKeyDown={handleCityKeyDown}
                      placeholder="Type city name and press Enter"
                      disabled={submitting}
                    />
                    <button
                      type="button"
                      className="fz-btn-outline-purple fz-btn-sm flex-shrink-0"
                      onClick={handleAddCityChip}
                      disabled={submitting}
                    >
                      <Plus size={16} aria-hidden="true" />
                      <span>Add</span>
                    </button>
                  </div>

                  {form.cities.length > 0 && (
                    <div className="d-flex flex-wrap gap-2 mt-2">
                      {form.cities.map((cityName) => (
                        <span
                          key={cityName}
                          className="d-inline-flex align-items-center gap-1 px-2 py-1 rounded-pill small fw-medium fz-fade-in"
                          style={{
                            backgroundColor: "var(--fz-purple-soft)",
                            color: "var(--fz-purple)",
                            border: "1px solid var(--fz-purple-border)",
                          }}
                        >
                          <span>{cityName}</span>
                          <button
                            type="button"
                            className="btn btn-link p-0 border-0 d-inline-flex align-items-center text-reset"
                            onClick={() => handleRemoveCityChip(cityName)}
                            disabled={submitting}
                            aria-label={`Remove ${cityName}`}
                          >
                            <X size={13} aria-hidden="true" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </>
              )}

              {errors.cities && (
                <div className="invalid-feedback d-block">{errors.cities}</div>
              )}

              {!isEdit && (
                <div className="fz-xs mt-1">
                  {availableStates.length === 0
                    ? "No states yet — enter your first state, then add cities."
                    : 'Select a state (or choose "+ Add New State"), then add cities.'}
                </div>
              )}
            </div>

            {/* Status */}
            <div className="col-12">
              <label
                htmlFor="city-status"
                className="form-label small fw-semibold mb-1"
              >
                Status
              </label>
              <select
                id="city-status"
                className="form-select"
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, status: e.target.value }))
                }
                disabled={submitting}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Footer */}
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
              className="fz-btn-primary fz-btn-sm"
              disabled={submitting}
            >
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

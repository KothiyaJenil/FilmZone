import { useEffect, useMemo, useState } from "react";
import { Check, MapPin, Search, X } from "lucide-react";

export default function CityPickerModal({
  open,
  cities = [],
  loading = false,
  selectedCity = "",
  onSelect,
  onClose,
}) {
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const filteredCities = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return cities;
    return cities.filter((city) => {
      const name = String(typeof city === "string" ? city : city?.name ?? "").toLowerCase();
      const stateName = String(typeof city === "string" ? "" : city?.stateName ?? "").toLowerCase();
      return name.includes(q) || stateName.includes(q);
    });
  }, [cities, search]);

  if (!open) return null;

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3 fz-fade-in"
      style={{
        zIndex: 1080,
        backgroundColor: "color-mix(in srgb, var(--bs-black) 52%, transparent)",
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="city-picker-title"
      onClick={onClose}
    >
      <div
        className="fz-surface w-100 fz-slide-up d-flex flex-column"
        style={{
          maxWidth: "560px",
          maxHeight: "82vh",
          borderRadius: "var(--fz-radius-lg)",
          boxShadow: "var(--fz-shadow-lg)",
          overflow: "hidden",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="d-flex align-items-center justify-content-between gap-2 px-4 py-3 border-bottom flex-shrink-0"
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
            <div>
              <h2 id="city-picker-title" className="h6 fw-bold mb-0">
                Select Your City
              </h2>
              <p className="fz-xs mb-0">Discover movies and theatres near you</p>
            </div>
          </div>

          <button
            type="button"
            className="fz-btn-ghost fz-btn-sm p-1"
            onClick={onClose}
            aria-label="Close city selector"
            style={{ minWidth: "36px", minHeight: "36px" }}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Search Bar */}
        <div
          className="px-4 py-3 border-bottom flex-shrink-0"
          style={{
            borderColor: "var(--fz-border)",
            backgroundColor: "var(--fz-surface-alt)",
          }}
        >
          <div className="position-relative">
            <Search
              size={16}
              className="position-absolute top-50 translate-middle-y fz-meta"
              style={{ left: "12px", pointerEvents: "none" }}
              aria-hidden="true"
            />
            <input
              type="search"
              className="form-control"
              style={{ paddingLeft: "38px", minHeight: "42px" }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search city or state..."
              aria-label="Search city or state"
              autoFocus
            />
          </div>
        </div>

        {/* City List Grid */}
        <div className="p-4 overflow-y-auto flex-grow-1">
          {loading ? (
            <div className="row g-2">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="col-6 col-sm-4">
                  <div className="fz-skeleton" style={{ height: "58px" }} />
                </div>
              ))}
            </div>
          ) : filteredCities.length === 0 ? (
            <div className="text-center py-4">
              <div
                className="d-inline-flex align-items-center justify-content-center mb-2"
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "50%",
                  backgroundColor: "var(--fz-purple-soft)",
                  color: "var(--fz-purple)",
                }}
              >
                <MapPin size={20} aria-hidden="true" />
              </div>
              <p className="fw-semibold small mb-1">No Cities Found</p>
              <p className="fz-xs mb-0">
                {search.trim()
                  ? `No matches for "${search.trim()}".`
                  : "No cities are available right now."}
              </p>
            </div>
          ) : (
            <div className="row g-2">
              {filteredCities.map((city) => {
                const label = typeof city === "string" ? city : city?.name ?? "";
                const stateName = typeof city === "string" ? "" : city?.stateName ?? "";
                if (!label) return null;

                const isSelected =
                  selectedCity &&
                  label.toLowerCase() === selectedCity.toLowerCase();

                return (
                  <div
                    key={typeof city === "string" ? city : city?.id ?? label}
                    className="col-6 col-sm-4"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelect?.(label);
                        onClose?.();
                      }}
                      className="w-100 h-100 text-start px-3 py-2 d-flex align-items-center justify-content-between gap-2"
                      style={{
                        borderRadius: "var(--fz-radius-btn)",
                        border: `1px solid ${
                          isSelected
                            ? "var(--fz-purple)"
                            : "var(--fz-border)"
                        }`,
                        backgroundColor: isSelected
                          ? "var(--fz-purple-soft)"
                          : "var(--fz-surface)",
                        color: "var(--fz-text)",
                        minHeight: "56px",
                        transition:
                          "border-color 0.15s ease, background-color 0.15s ease, transform 0.15s ease",
                      }}
                    >
                      <span className="min-w-0">
                        <span
                          className="d-block fw-semibold small text-truncate text-capitalize"
                          style={{
                            color: isSelected
                              ? "var(--fz-purple)"
                              : "var(--fz-text)",
                          }}
                        >
                          {label}
                        </span>
                        {stateName && (
                          <span className="d-block fz-xs text-truncate text-capitalize">
                            {stateName}
                          </span>
                        )}
                      </span>

                      {isSelected && (
                        <Check
                          size={16}
                          className="flex-shrink-0"
                          style={{ color: "var(--fz-purple)" }}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { Check, MapPin, Search, X } from "lucide-react";
import Loader from "../../../common/components/Loader";
import { getCities } from "../../../service/cityService";
import { getGuestCity } from "../../../utils/guestCity";

function normalizeCities(raw) {
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(raw?.data)
      ? raw.data
      : [];

  // Already flattened by MoviegoerNavbar: [{ id, name, stateName }]
  if (
    list.length > 0 &&
    typeof list[0]?.name === "string" &&
    !Array.isArray(list[0]?.cities)
  ) {
    return list;
  }

  // Raw State docs from /site-admin/cities/get-cities: [{ _id, name, cities: [{ _id, name }] }]
  const rows = [];
  for (const st of list) {
    const stateName = String(st?.name ?? "").trim();
    const cities = Array.isArray(st?.cities) ? st.cities : [];
    for (const c of cities) {
      const cityName = String(typeof c === "string" ? c : c?.name ?? "").trim();
      if (!cityName) continue;
      rows.push({
        id: c?._id || `${ stateName }-${ cityName }`,
        name: cityName,
        stateName,
      });
    }
  }
  return rows.sort((a, b) => a.name.localeCompare(b.name));
}

export default function CityPickerModal({
  open,
  onClose,
  selectedCity = "",
  cities: controlledCities,
  loading: controlledLoading = false,
  onSelect,
  onCityChange,
}) {
  const [fetchedCities, setFetchedCities] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!open || Array.isArray(controlledCities)) return;

    let active = true;
    Promise.resolve().then(() => {
      if (active) setFetching(true);
    });

    getCities()
      .then((res) => {
        if (!active) return;
        setFetchedCities(normalizeCities(res));
      })
      .catch(() => {
        if (!active) return;
        toast.error("Could not load cities.");
      })
      .finally(() => {
        if (active) setFetching(false);
      });

    return () => {
      active = false;
    };
  }, [open, controlledCities]);

  const allCities = useMemo(() => {
    if (Array.isArray(controlledCities)) return normalizeCities(controlledCities);
    return fetchedCities;
  }, [controlledCities, fetchedCities]);

  const filteredCities = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allCities;
    return allCities.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.stateName.toLowerCase().includes(q)
    );
  }, [allCities, search]);

  const currentCity = (selectedCity || getGuestCity() || "").trim();
  const isLoading = Array.isArray(controlledCities)
    ? controlledLoading
    : fetching;

  if (!open) return null;

  const handlePick = (cityName) => {
    if (onSelect) {
      onSelect(cityName);
    } else if (onCityChange) {
      onCityChange(cityName);
      onClose?.();
    }
  };

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      aria-label="Select your city"
      style={ {
        backgroundColor: "rgba(10, 8, 18, 0.62)",
        backdropFilter: "blur(4px)",
        zIndex: 1060,
      } }
      onClick={ onClose }
    >
      <div
        className="modal-dialog modal-dialog-centered modal-dialog-scrollable"
        style={ { maxWidth: "600px" } }
        onClick={ (e) => e.stopPropagation() }
      >
        <div
          className="modal-content border shadow-lg"
          style={ {
            backgroundColor: "var(--fz-surface)",
            borderColor: "var(--fz-border)",
            color: "var(--fz-text)",
            borderRadius: "18px",
          } }
        >
          {/* Header */ }
          <div
            className="modal-header border-bottom px-4 py-3"
            style={ { borderColor: "var(--fz-border)" } }
          >
            <div className="d-flex align-items-center gap-2">
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={ {
                  width: "36px",
                  height: "36px",
                  backgroundColor: "var(--fz-purple-soft)",
                  color: "var(--fz-purple)",
                } }
              >
                <MapPin size={ 18 } aria-hidden="true" />
              </span>
              <div>
                <h5 className="modal-title fw-bold mb-0" style={ { fontSize: "1.05rem" } }>
                  Select Your City
                </h5>
                <div className="fz-xs">
                  { currentCity
                    ? `Current city: ${ currentCity }`
                    : "Choose a city to explore theaters & shows" }
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={ onClose }
              aria-label="Close"
              className="d-inline-flex align-items-center justify-content-center rounded-3 border flex-shrink-0 ms-auto"
              style={ {
                width: "34px",
                height: "34px",
                padding: 0,
                backgroundColor: "var(--fz-surface-alt)",
                borderColor: "var(--fz-border)",
                color: "var(--fz-text-secondary)",
                cursor: "pointer",
              } }
            >
              <X size={ 16 } aria-hidden="true" />
            </button>
          </div>

          {/* Body */ }
          <div className="modal-body px-4 py-3 d-flex flex-column gap-3">
            {/* Search Input */ }
            <div className="position-relative">
              <Search
                size={ 15 }
                aria-hidden="true"
                className="position-absolute top-50 translate-middle-y ms-3"
                style={ { color: "var(--fz-text-muted)", pointerEvents: "none" } }
              />
              <input
                type="text"
                autoFocus
                className="form-control fz-input ps-5 pe-5"
                placeholder="Search for your city or state..."
                value={ search }
                onChange={ (e) => setSearch(e.target.value) }
              />
              { search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={ () => setSearch("") }
                  className="d-inline-flex align-items-center justify-content-center rounded-circle border-0 position-absolute top-50 end-0 translate-middle-y me-2"
                  style={ {
                    width: "24px",
                    height: "24px",
                    padding: 0,
                    backgroundColor: "var(--fz-surface)",
                    color: "var(--fz-text-muted)",
                    cursor: "pointer",
                  } }
                >
                  <X size={ 13 } aria-hidden="true" />
                </button>
              ) }
            </div>

            {/* Count Label */ }
            { !isLoading && filteredCities.length > 0 && (
              <div className="d-flex align-items-center justify-content-between">
                <span className="fz-xs fw-semibold text-uppercase">
                  Available Cities
                </span>
                <span className="fz-xs tabular-nums">
                  { filteredCities.length }{ " " }
                  { filteredCities.length === 1 ? "city" : "cities" }
                </span>
              </div>
            ) }

            {/* City Grid */ }
            { isLoading ? (
              <div className="py-4">
                <Loader fullScreen={ false } message="Loading cities..." tip="" />
              </div>
            ) : filteredCities.length === 0 ? (
              <div className="text-center py-5">
                <MapPin
                  size={ 28 }
                  className="mb-2"
                  style={ { color: "var(--fz-text-muted)" } }
                  aria-hidden="true"
                />
                <div className="fw-semibold small mb-1">No cities found</div>
                <div className="fz-xs">
                  { search
                    ? `No match for "${ search }". Try another keyword.`
                    : "No cities have been added yet." }
                </div>
              </div>
            ) : (
              <div className="row g-2">
                { filteredCities.map((item) => {
                  const isActive =
                    currentCity.toLowerCase() === item.name.toLowerCase();

                  return (
                    <div key={ item.id } className="col-6 col-sm-4">
                      <button
                        type="button"
                        onClick={ () => handlePick(item.name) }
                        className="w-100 h-100 d-flex align-items-center justify-content-between gap-2 px-3 py-2 rounded-3 border text-start"
                        style={ {
                          backgroundColor: isActive
                            ? "var(--fz-purple-soft)"
                            : "var(--fz-surface-alt)",
                          borderColor: isActive
                            ? "var(--fz-purple)"
                            : "var(--fz-border)",
                          color: "var(--fz-text)",
                          transition: "border-color 0.15s ease, background-color 0.15s ease",
                        } }
                      >
                        <div className="min-w-0">
                          <div
                            className="fw-semibold small text-truncate text-capitalize"
                            style={ {
                              color: isActive
                                ? "var(--fz-purple)"
                                : "var(--fz-text)",
                            } }
                          >
                            { item.name }
                          </div>
                          { item.stateName && (
                            <div
                              className="fz-xs text-truncate text-capitalize"
                              style={ { color: "var(--fz-text-secondary)" } }
                            >
                              { item.stateName }
                            </div>
                          ) }
                        </div>
                        { isActive && (
                          <Check
                            size={ 15 }
                            className="flex-shrink-0"
                            style={ { color: "var(--fz-purple)" } }
                            aria-hidden="true"
                          />
                        ) }
                      </button>
                    </div>
                  );
                }) }
              </div>
            ) }
          </div>
        </div>
      </div>
    </div>
  );
}

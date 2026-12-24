import { useEffect, useMemo, useState } from "react";
import { MapPin, Pencil, PlusCircle, Search } from "lucide-react";
import { Link } from "react-router";
import { toast } from "react-toastify";
import {
  addCities,
  getCities,
  updateCity,
} from "../../../service/cityService";
import CityFormModal from "../components/CityFormModal";

function flattenCities(stateList) {
  if (!Array.isArray(stateList)) return [];
  const rows = [];

  stateList.forEach((stateDoc) => {
    const stateId = stateDoc?._id ?? "";
    const stateName = String(stateDoc?.name ?? "").trim();
    const list = Array.isArray(stateDoc?.cities) ? stateDoc.cities : [];

    list.forEach((cityDoc) => {
      const cityId = cityDoc?._id ?? `${ stateId }-${ cityDoc?.name ?? "" }`;
      const cityName = String(cityDoc?.name ?? "").trim();
      if (!cityName) return;

      rows.push({
        id: cityId,
        name: cityName,
        stateId,
        stateName,
      });
    });
  });

  return rows;
}

export default function CitiesPage() {
  const [stateGroups, setStateGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedState, setSelectedState] = useState("all");
  const [sortMode, setSortMode] = useState("city"); // "state" | "city"

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCity, setEditingCity] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadCities = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getCities();
      setStateGroups(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load cities."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getCities()
      .then((data) => {
        if (active) setStateGroups(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) {
          setError(
            err?.response?.data?.message ||
            err?.message ||
            "Failed to load cities."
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

  const allCities = useMemo(() => flattenCities(stateGroups), [stateGroups]);

  const availableStates = useMemo(() => {
    return stateGroups
      .map((s) => String(s?.name ?? "").trim())
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
  }, [stateGroups]);

  const filteredCities = useMemo(() => {
    const q = search.trim().toLowerCase();

    return allCities
      .filter((item) => {
        const matchesSearch =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.stateName.toLowerCase().includes(q);

        const matchesState =
          selectedState === "all" ||
          item.stateName.toLowerCase() === selectedState.toLowerCase();

        return matchesSearch && matchesState;
      })
      .sort((a, b) => {
        const cityCmp = a.name.localeCompare(b.name);
        const stateCmp = a.stateName.localeCompare(b.stateName);

        if (sortMode === "state") {
          return stateCmp !== 0 ? stateCmp : cityCmp;
        }
        return cityCmp !== 0 ? cityCmp : stateCmp;
      });
  }, [allCities, search, selectedState, sortMode]);

  const openAddModal = () => {
    setEditingCity(null);
    setModalOpen(true);
  };

  const openEditModal = (city) => {
    setEditingCity(city);
    setModalOpen(true);
  };

  const handleSave = async (payload) => {
    setSubmitting(true);
    try {
      if (payload.mode === "edit") {
        await updateCity(payload.stateId, payload.cityId, {
          state: payload.state,
          city: payload.city,
        });
        toast.success("State and city updated successfully.");
      } else {
        await addCities({
          state: payload.state,
          city: payload.city,
        });
        const count = payload.city.length;
        toast.success(
          `Added ${ count } ${ count === 1 ? "city" : "cities" } to ${ payload.state }.`
        );
      }

      setModalOpen(false);
      setEditingCity(null);
      await loadCities();
    } catch (err) {
      toast.error(
        err?.response?.data?.message || err?.message || "Could not save city."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetFilters = () => {
    setSearch("");
    setSelectedState("all");
    setSortMode("city");
  };

  const hasActiveFilters =
    search.trim() !== "" || selectedState !== "all" || sortMode !== "city";

  return (
    <div className="fz-page-enter">
      {/* Header */ }
      <div className="d-flex flex-column flex-sm-row align-items-sm-end justify-content-between gap-3 mb-4">
        <div className="min-w-0">
          <nav aria-label="breadcrumb" className="mb-1">
            <ol className="breadcrumb mb-0 small">
              <li className="breadcrumb-item">
                <Link to="/site-admin/dashboard" className="fz-meta">
                  Dashboard
                </Link>
              </li>
              <li className="breadcrumb-item fz-meta">Master Data</li>
              <li className="breadcrumb-item active" aria-current="page">
                Cities
              </li>
            </ol>
          </nav>
          <div className="d-flex align-items-baseline gap-2 flex-wrap">
            <p className="fz-h2 mb-0">Cities</p>
            <span className="fz-xs tabular-nums">
              ({ filteredCities.length }{ " " }
              { filteredCities.length === 1 ? "city" : "cities" })
            </span>
          </div>
        </div>

        <button
          type="button"
          className="fz-btn-primary align-self-start align-self-sm-auto flex-shrink-0"
          onClick={ openAddModal }
        >
          <PlusCircle size={ 18 } aria-hidden="true" />
          <span>Add City</span>
        </button>
      </div>

      {/* Filters Card */ }
      <div className="fz-surface p-3 mb-4">
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md-5">
            <div className="position-relative">
              <Search
                size={ 15 }
                className="position-absolute top-50 translate-middle-y fz-meta"
                style={ { left: "11px", pointerEvents: "none" } }
                aria-hidden="true"
              />
              <input
                type="search"
                className="form-control form-control-sm"
                style={ { paddingLeft: "34px", minHeight: "40px" } }
                placeholder="Search city or state..."
                value={ search }
                onChange={ (e) => setSearch(e.target.value) }
                aria-label="Search city or state"
              />
            </div>
          </div>

          <div className="col-12 col-sm-6 col-md-3">
            <select
              className="form-select form-select-sm text-capitalize"
              style={ { minHeight: "40px" } }
              value={ selectedState }
              onChange={ (e) => setSelectedState(e.target.value) }
              aria-label="Filter by state"
            >
              <option value="all">All States</option>
              { availableStates.map((st) => (
                <option key={ st } value={ st } className="text-capitalize">
                  { st }
                </option>
              )) }
            </select>
          </div>

          <div className="col-12 col-sm-6 col-md-4">
            <select
              className="form-select form-select-sm"
              style={ { minHeight: "40px" } }
              value={ sortMode }
              onChange={ (e) => setSortMode(e.target.value) }
              aria-label="Sort cities alphabetically"
            >
              <option value="state">Alphabets by State</option>
              <option value="city">Alphabets by Cities</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading / Error / Empty / Card Grid */ }
      {/* Loading / Error / Empty / Card Grid */ }
      { loading ? (
        <div className="row g-2">
          { [1, 2, 3, 4, 5, 6].map((n) => (
            <div key={ n } className="col-12 col-sm-6 col-md-4 col-lg-3 col-xl-2">
              <div className="fz-skeleton" style={ { height: "64px" } } />
            </div>
          )) }
        </div>
      ) : error ? (
        <div className="fz-surface p-5 text-center">
          <p className="fz-alert-error-text fw-semibold mb-2">{ error }</p>
          <button
            type="button"
            className="fz-btn-outline-purple fz-btn-sm"
            onClick={ loadCities }
          >
            Retry
          </button>
        </div>
      ) : filteredCities.length === 0 ? (
        <div className="fz-surface p-5 text-center">
          <div
            className="d-inline-flex align-items-center justify-content-center mb-3"
            style={ {
              width: "48px",
              height: "48px",
              borderRadius: "50%",
              backgroundColor: "var(--fz-purple-soft)",
              color: "var(--fz-purple)",
            } }
          >
            <MapPin size={ 22 } aria-hidden="true" />
          </div>
          <p className="h6 fw-semibold mb-1">No Cities Found</p>
          <p className="fz-meta mb-3">
            { hasActiveFilters
              ? "Try another state or search term."
              : "Click Add City to add your first state and cities." }
          </p>
          { hasActiveFilters ? (
            <button
              type="button"
              className="fz-btn-outline-purple fz-btn-sm"
              onClick={ handleResetFilters }
            >
              Clear Filters
            </button>
          ) : (
            <button
              type="button"
              className="fz-btn-primary fz-btn-sm"
              onClick={ openAddModal }
            >
              <PlusCircle size={ 16 } aria-hidden="true" />
              <span>Add City</span>
            </button>
          ) }
        </div>
      ) : (
        <div className="row g-2">
          { filteredCities.map((city) => (
            <div
              key={ city.id }
              className="col-12 col-sm-6 col-md-4 col-lg-3 col-xl-2"
            >
              <div className="fz-surface fz-surface-hover h-100 px-3 py-2 d-flex align-items-center justify-content-between gap-2">
                <div className="min-w-0">
                  <h1
                    className="mb-0 fw-bold text-truncate text-capitalize"
                    style={ {
                      fontSize: "0.95rem",
                      lineHeight: 1.25,
                      color: "var(--fz-text)",
                    } }
                  >
                    { city.name }
                  </h1>
                  <h3
                    className="mb-0 fw-medium text-truncate text-capitalize"
                    style={ {
                      fontSize: "0.75rem",
                      lineHeight: 1.3,
                      color: "var(--fz-text-secondary)",
                    } }
                  >
                    { city.stateName }
                  </h3>
                </div>

                <button
                  type="button"
                  className="fz-btn-ghost fz-btn-sm p-1 flex-shrink-0"
                  onClick={ () => openEditModal(city) }
                  title={ `Edit ${ city.name }` }
                  aria-label={ `Edit ${ city.name }` }
                  style={ {
                    minWidth: "32px",
                    minHeight: "32px",
                    color: "var(--fz-purple)",
                  } }
                >
                  <Pencil size={ 14 } aria-hidden="true" />
                </button>
              </div>
            </div>
          )) }
        </div>
      ) }

      {/* Add / Edit Modal */ }
      <CityFormModal
        key={ editingCity?.id || (modalOpen ? "add-open" : "closed") }
        open={ modalOpen }
        existing={ editingCity }
        availableStates={ availableStates }
        submitting={ submitting }
        onClose={ () => {
          setModalOpen(false);
          setEditingCity(null);
        } }
        onSubmit={ handleSave }
      />
    </div>
  );
}

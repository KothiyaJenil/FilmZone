import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pencil,
  PlusCircle,
  Search,
  Trash2,
} from "lucide-react";
import { Link } from "react-router";
import { toast } from "react-toastify";
import {
  createCity,
  deleteCity,
  getCities,
  toggleCityStatus,
  updateCity,
} from "../../../service/cityService";
import CityFormModal from "../components/CityFormModal";

const PAGE_SIZE = 6;

function getCityId(city) {
  return city?._id ?? city?.id;
}

export default function CitiesPage() {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCity, setEditingCity] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadCities = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getCities();
      setCities(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load cities from server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getCities()
      .then((data) => {
        if (active) setCities(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) {
          setError(
            err?.response?.data?.message ||
            err?.message ||
            "Failed to load cities from server."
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

  const availableStates = useMemo(() => {
    const map = new Map();
    cities.forEach((item) => {
      const st = String(item?.state || "").trim();
      if (st && !map.has(st.toLowerCase())) {
        map.set(st.toLowerCase(), st);
      }
    });
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [cities]);

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = cities.filter((item) => {
      const matchesStatus = statusFilter === "all" || item.status === statusFilter;
      const matchesQuery =
        !q ||
        String(item.name || "").toLowerCase().includes(q) ||
        String(item.state || "").toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });

    return [...filtered].sort((a, b) => {
      const av = String(a[sortBy] || "").toLowerCase();
      const bv = String(b[sortBy] || "").toLowerCase();
      const cmp = av.localeCompare(bv);
      return sortOrder === "asc" ? cmp : -cmp;
    });
  }, [cities, search, statusFilter, sortBy, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filteredAndSorted.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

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
      if (payload.mode === "edit" && payload.id) {
        await updateCity(payload.id, {
          name: payload.name,
          state: payload.state,
          status: payload.status,
        });
        toast.success(`${ payload.name } updated successfully.`);
      } else {
        const results = await Promise.allSettled(
          payload.cities.map((cityName) =>
            createCity({
              name: cityName,
              state: payload.state,
              status: payload.status,
            })
          )
        );
        const succeeded = results.filter((r) => r.status === "fulfilled").length;
        const failed = results.length - succeeded;

        if (succeeded > 0) {
          toast.success(
            `Added ${ succeeded } ${ succeeded === 1 ? "city" : "cities" } to ${ payload.state }.`
          );
        }
        if (failed > 0) {
          toast.error(`${ failed } ${ failed === 1 ? "city" : "cities" } failed to save.`);
        }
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

  const handleToggleStatus = async (city) => {
    const id = getCityId(city);
    const nextStatus = city.status === "active" ? "inactive" : "active";
    try {
      await toggleCityStatus(id, nextStatus);
      await loadCities();
      toast.success(
        `${ city.name } marked as ${ nextStatus === "active" ? "Active" : "Inactive" }.`
      );
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
        err?.message ||
        "Could not update city status."
      );
    }
  };

  const handleDelete = async (city) => {
    const id = getCityId(city);
    const confirmed = window.confirm(
      `Delete "${ city.name }" (${ city.state }) from the platform?`
    );
    if (!confirmed) return;

    try {
      await deleteCity(id);
      await loadCities();
      toast.success(`${ city.name } deleted.`);
    } catch (err) {
      toast.error(
        err?.response?.data?.message || err?.message || "Could not delete city."
      );
    }
  };

  return (
    <div className="fz-page-enter">
      {/* Page Header */ }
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
                City Management
              </li>
            </ol>
          </nav>
          <h1 className="fz-h2">City Management</h1>
          <p className="fz-meta mb-0 mt-1">
            Select an existing state or add a new one, then add multiple cities
            under it for theatre onboarding and moviegoer discovery.
          </p>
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

      {/* Card */ }
      <div className="fz-surface overflow-hidden">
        {/* Toolbar */ }
        <div
          className="d-flex flex-wrap align-items-center justify-content-between gap-2 p-3 border-bottom"
          style={ { borderColor: "var(--fz-border)" } }
        >
          <div className="d-flex flex-wrap align-items-center gap-2 flex-grow-1">
            <div
              className="position-relative flex-grow-1"
              style={ { maxWidth: "280px", minWidth: "180px" } }
            >
              <Search
                size={ 15 }
                className="position-absolute top-50 translate-middle-y fz-meta"
                style={ { left: "11px", pointerEvents: "none" } }
                aria-hidden="true"
              />
              <input
                type="search"
                className="form-control form-control-sm"
                style={ { paddingLeft: "34px", minHeight: "38px" } }
                placeholder="Search city or state..."
                value={ search }
                onChange={ (e) => {
                  setSearch(e.target.value);
                  setPage(1);
                } }
                aria-label="Search cities by name or state"
              />
            </div>

            <select
              className="form-select form-select-sm"
              style={ { width: "auto", minHeight: "38px" } }
              value={ statusFilter }
              onChange={ (e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              } }
              aria-label="Filter by status"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <span className="fz-xs tabular-nums">
            { filteredAndSorted.length }{ " " }
            { filteredAndSorted.length === 1 ? "city" : "cities" }
          </span>
        </div>

        {/* Content States */ }
        { loading ? (
          <div className="p-4">
            <div className="fz-skeleton mb-2" style={ { height: "42px" } } />
            <div className="fz-skeleton mb-2" style={ { height: "42px" } } />
            <div className="fz-skeleton" style={ { height: "42px" } } />
          </div>
        ) : error ? (
          <div className="p-5 text-center">
            <p className="fz-alert-error-text fw-semibold mb-2">{ error }</p>
            <button
              type="button"
              className="fz-btn-outline-purple fz-btn-sm"
              onClick={ loadCities }
            >
              Retry
            </button>
          </div>
        ) : pageRows.length === 0 ? (
          <div className="p-5 text-center">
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
            <h2 className="h6 fw-semibold mb-1">No Cities Added Yet</h2>
            <p className="fz-meta mb-3">
              Add a state and its cities or clear active filters.
            </p>
            <button
              type="button"
              className="fz-btn-primary fz-btn-sm"
              onClick={ openAddModal }
            >
              <PlusCircle size={ 16 } aria-hidden="true" />
              <span>Add City</span>
            </button>
          </div>
        ) : (
          <div className="fz-scroll-box">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr className="small fz-meta text-uppercase">
                  { [
                    { key: "name", label: "City Name" },
                    { key: "state", label: "State Name" },
                    { key: "status", label: "Status" },
                  ].map((col) => (
                    <th key={ col.key } className="px-3 py-3 text-nowrap">
                      <button
                        type="button"
                        className="btn btn-link p-0 text-decoration-none text-reset d-inline-flex align-items-center gap-1 fw-semibold small text-uppercase"
                        onClick={ () => handleSort(col.key) }
                      >
                        <span>{ col.label }</span>
                        <ArrowUpDown size={ 13 } aria-hidden="true" />
                      </button>
                    </th>
                  )) }
                  <th className="px-3 py-3 text-end text-nowrap fw-semibold small text-uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                { pageRows.map((city) => {
                  const rowId = getCityId(city);
                  const isActive = city.status === "active";
                  return (
                    <tr key={ rowId }>
                      <td className="px-3 py-3 fw-semibold text-nowrap">
                        { city.name }
                      </td>
                      <td className="px-3 py-3 text-nowrap fz-meta">
                        { city.state }
                      </td>
                      <td className="px-3 py-3 text-nowrap">
                        <span
                          className="badge rounded-pill fw-semibold px-2 py-1"
                          style={ {
                            backgroundColor: isActive
                              ? "var(--fz-success-soft)"
                              : "var(--fz-surface-alt)",
                            color: isActive
                              ? "var(--fz-success)"
                              : "var(--fz-text-secondary)",
                            border: `1px solid ${ isActive
                                ? "var(--fz-success-soft)"
                                : "var(--fz-border)"
                              }`,
                          } }
                        >
                          { isActive ? "Active" : "Inactive" }
                        </span>
                      </td>
                      <td className="px-3 py-3 text-end text-nowrap">
                        <div className="d-inline-flex align-items-center gap-1">
                          <button
                            type="button"
                            className="fz-btn-secondary fz-btn-sm px-2"
                            onClick={ () => openEditModal(city) }
                            title="Edit city"
                            aria-label={ `Edit ${ city.name }` }
                          >
                            <Pencil size={ 14 } aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            className="fz-btn-outline-purple fz-btn-sm"
                            onClick={ () => handleToggleStatus(city) }
                          >
                            { isActive ? "Deactivate" : "Activate" }
                          </button>

                          <button
                            type="button"
                            className="fz-btn-ghost fz-btn-sm px-2"
                            style={ { color: "var(--fz-error)" } }
                            onClick={ () => handleDelete(city) }
                            title="Delete city"
                            aria-label={ `Delete ${ city.name }` }
                          >
                            <Trash2 size={ 14 } aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                }) }
              </tbody>
            </table>
          </div>
        ) }

        {/* Pagination */ }
        { !loading && !error && filteredAndSorted.length > 0 && (
          <div
            className="d-flex flex-wrap align-items-center justify-content-between gap-2 px-3 py-2 border-top"
            style={ { borderColor: "var(--fz-border)" } }
          >
            <span className="fz-xs tabular-nums">
              Page { currentPage } of { totalPages }
            </span>

            <div className="d-inline-flex align-items-center gap-1">
              <button
                type="button"
                className="fz-btn-secondary fz-btn-sm px-2"
                disabled={ currentPage <= 1 }
                onClick={ () => setPage((p) => Math.max(1, p - 1)) }
                aria-label="Previous page"
              >
                <ChevronLeft size={ 16 } aria-hidden="true" />
              </button>
              <button
                type="button"
                className="fz-btn-secondary fz-btn-sm px-2"
                disabled={ currentPage >= totalPages }
                onClick={ () => setPage((p) => Math.min(totalPages, p + 1)) }
                aria-label="Next page"
              >
                <ChevronRight size={ 16 } aria-hidden="true" />
              </button>
            </div>
          </div>
        ) }
      </div>

      {/* Add / Edit City Modal */ }
      <CityFormModal
        key={ getCityId(editingCity) || (modalOpen ? "add-open" : "closed") }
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

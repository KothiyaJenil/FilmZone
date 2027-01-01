import { useEffect, useState } from "react";
import { Link } from "react-router";
import { toast } from "react-toastify";
import { Pencil, PlusCircle, Search, Trash2 } from "lucide-react";
import Loader from "../../../common/components/Loader";
import {
  createMasterItem,
  deleteMasterItem,
  getMasterItems,
  updateMasterItem,
} from "../../../service/masterDataService";
import MasterDataFormModal from "../components/MasterDataFormModal";

export default function MasterDataPage({
  type,
  title,
  singularLabel,
  subtitle,
  icon: Icon,
  hasCode = false,
  namePlaceholder = "",
  secondaryPlaceholder = "",
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const reload = async (nextStatus = statusFilter, nextSearch = search) => {
    setLoading(true);
    setError("");
    try {
      const res = await getMasterItems(type, {
        status: nextStatus,
        search: nextSearch.trim() || undefined,
      });
      setItems(Array.isArray(res?.data?.items) ? res.data.items : []);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          `Failed to load ${title.toLowerCase()}.`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const timer = setTimeout(() => {
      getMasterItems(type, {
        status: statusFilter,
        search: search.trim() || undefined,
      })
        .then((res) => {
          if (!active) return;
          setItems(Array.isArray(res?.data?.items) ? res.data.items : []);
          setError("");
        })
        .catch((err) => {
          if (!active) return;
          setError(
            err?.response?.data?.message ||
              err?.message ||
              `Failed to load ${title.toLowerCase()}.`
          );
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, search ? 250 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [type, title, statusFilter, search]);

  const handleSave = async (payload) => {
    setBusy(true);
    try {
      if (payload.id) {
        const { id, ...body } = payload;
        await updateMasterItem(type, id, body);
        toast.success(`${singularLabel} updated successfully.`);
      } else {
        await createMasterItem(type, payload);
        toast.success(`${singularLabel} added successfully.`);
      }
      setModalOpen(false);
      setEditing(null);
      await reload();
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          `Could not save ${singularLabel.toLowerCase()}.`
      );
    } finally {
      setBusy(false);
    }
  };

  const handleToggleStatus = async (item) => {
    setBusy(true);
    try {
      await updateMasterItem(type, item._id, { isActive: !item.isActive });
      toast.info(
        `"${item.name}" marked ${!item.isActive ? "active" : "inactive"}.`
      );
      await reload();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Could not update status.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    setBusy(true);
    try {
      await deleteMasterItem(type, item._id);
      toast.success(`"${item.name}" deleted.`);
      await reload();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Could not delete item.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fz-page-enter">
      {/* Header */}
      <div className="d-flex flex-column flex-sm-row align-items-sm-end justify-content-between gap-3 mb-4">
        <div>
          <nav aria-label="breadcrumb" className="mb-1">
            <ol className="breadcrumb mb-0 small">
              <li className="breadcrumb-item">
                <Link to="/site-admin/dashboard" className="fz-meta">
                  Dashboard
                </Link>
              </li>
              <li className="breadcrumb-item fz-meta">Master Data</li>
              <li className="breadcrumb-item active" aria-current="page">
                {title}
              </li>
            </ol>
          </nav>
          <h1 className="fz-h2 mb-1">{title}</h1>
          <p className="fz-meta mb-0">{subtitle}</p>
        </div>

        <button
          type="button"
          className="fz-btn-primary fz-btn-sm flex-shrink-0"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <PlusCircle size={15} aria-hidden="true" />
          <span>Add {singularLabel}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="fz-surface p-3 mb-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
        <div className="d-flex flex-wrap gap-2">
          {["all", "active", "inactive"].map((st) => (
            <button
              key={st}
              type="button"
              className={
                statusFilter === st
                  ? "fz-btn-primary fz-btn-sm text-capitalize"
                  : "fz-btn-secondary fz-btn-sm text-capitalize"
              }
              onClick={() => {
                setLoading(true);
                setStatusFilter(st);
              }}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="position-relative" style={{ minWidth: "240px" }}>
          <Search
            size={15}
            aria-hidden="true"
            className="position-absolute top-50 translate-middle-y ms-3"
            style={{ color: "var(--fz-text-muted)" }}
          />
          <input
            type="text"
            className="form-control fz-input ps-5"
            placeholder={`Search ${title.toLowerCase()}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Content */}
      {loading || busy ? (
        <div className="fz-surface overflow-hidden">
          <Loader
            fullScreen={false}
            message={
              busy
                ? `Updating ${title.toLowerCase()}...`
                : `Loading ${title.toLowerCase()}...`
            }
            tip=""
          />
        </div>
      ) : error ? (
        <div className="fz-surface p-5 text-center">
          <p className="fz-alert-error-text fw-semibold mb-2">{error}</p>
          <button
            type="button"
            className="fz-btn-outline-purple fz-btn-sm"
            onClick={() => reload()}
          >
            Retry
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="fz-surface p-5 text-center">
          <div
            className="d-inline-flex align-items-center justify-content-center mb-3"
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "50%",
              backgroundColor: "var(--fz-purple-soft)",
              color: "var(--fz-purple)",
            }}
          >
            <Icon size={22} aria-hidden="true" />
          </div>
          <p className="h6 fw-semibold mb-1">No {title} Found</p>
          <p className="fz-meta mb-3">
            Click Add {singularLabel} to create your first entry.
          </p>
          <button
            type="button"
            className="fz-btn-primary fz-btn-sm"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <PlusCircle size={15} aria-hidden="true" />
            <span>Add {singularLabel}</span>
          </button>
        </div>
      ) : (
        <div className="fz-surface overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead style={{ backgroundColor: "var(--fz-surface-alt)" }}>
                <tr className="fz-xs text-uppercase">
                  <th className="ps-3 py-3">{singularLabel}</th>
                  <th className="py-3">{hasCode ? "ISO Code" : "Description"}</th>
                  <th className="py-3">Status</th>
                  <th className="text-end pe-3 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id}>
                    <td className="ps-3 py-3 fw-semibold">{item.name}</td>
                    <td className="small">
                      {hasCode ? (
                        <span
                          className="badge font-monospace text-uppercase"
                          style={{
                            backgroundColor: "var(--fz-purple-soft)",
                            color: "var(--fz-purple)",
                          }}
                        >
                          {item.code}
                        </span>
                      ) : (
                        <span className="fz-meta">
                          {item.description || "—"}
                        </span>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(item)}
                        className="badge rounded-pill border-0 px-2 py-1 fw-semibold"
                        style={{
                          cursor: "pointer",
                          backgroundColor: item.isActive
                            ? "var(--fz-success-soft)"
                            : "var(--fz-surface-alt)",
                          color: item.isActive
                            ? "var(--fz-success)"
                            : "var(--fz-text-secondary)",
                        }}
                      >
                        {item.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="text-end pe-3 text-nowrap">
                      <div className="d-inline-flex gap-1">
                        <button
                          type="button"
                          className="fz-btn-secondary fz-btn-sm px-2"
                          title={`Edit ${item.name}`}
                          onClick={() => {
                            setEditing(item);
                            setModalOpen(true);
                          }}
                        >
                          <Pencil size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="fz-btn-ghost fz-btn-sm px-2"
                          title={`Delete ${item.name}`}
                          style={{ color: "var(--fz-error)" }}
                          onClick={() => handleDelete(item)}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <MasterDataFormModal
        key={editing?._id || (modalOpen ? `add-${type}` : "closed")}
        open={modalOpen}
        existing={editing}
        singularLabel={singularLabel}
        hasCode={hasCode}
        namePlaceholder={namePlaceholder}
        secondaryPlaceholder={secondaryPlaceholder}
        submitting={busy}
        onClose={() => {
          if (busy) return;
          setModalOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSave}
      />
    </div>
  );
}

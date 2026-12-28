import { useEffect, useState } from "react";
import {
  BadgeCheck,
  Ban,
  Building2,
  CheckCircle2,
  Mail,
  MapPin,
  Monitor,
  Phone,
  Search,
  User,
  XCircle,
} from "lucide-react";
import { Link } from "react-router";
import { toast } from "react-toastify";
import Loader from "../../../common/components/Loader";
import {
  approveTheater,
  getTheaterApprovals,
  rejectTheater,
  suspendTheater,
} from "../../../service/theaterService";
import RejectReasonModal from "../components/RejectReasonModal";

const STATUS_TABS = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "suspended", label: "Suspended" },
  { key: "all", label: "All" },
];

function getStatusBadgeStyle(status) {
  switch (status) {
    case "approved":
      return {
        label: "Approved",
        bg: "var(--fz-success-soft)",
        color: "var(--fz-success)",
        border: "var(--fz-success-soft)",
      };
    case "rejected":
    case "suspended":
      return {
        label: status === "suspended" ? "Suspended" : "Rejected",
        bg: "var(--fz-error-soft)",
        color: "var(--fz-error)",
        border: "var(--fz-error-soft)",
      };
    default:
      return {
        label: "Pending",
        bg: "var(--fz-yellow-soft)",
        color: "var(--fz-yellow-ink)",
        border: "var(--fz-yellow-border)",
      };
  }
}

export default function TheaterApprovalsPage() {
  const [statusTab, setStatusTab] = useState("pending");
  const [search, setSearch] = useState("");
  const [theaters, setTheaters] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [actionState, setActionState] = useState({ id: null, type: null });
  const [rejectTarget, setRejectTarget] = useState(null);
  const [modalMode, setModalMode] = useState(null); // "reject" | "suspend" | null

  const handleTabChange = (nextTab) => {
    if (nextTab === statusTab) return;
    setLoading(true);
    setError("");
    setStatusTab(nextTab);
  };

  const handleSearchChange = (e) => {
    setLoading(true);
    setError("");
    setSearch(e.target.value);
  };

  const loadApprovals = async (nextStatus = statusTab, nextSearch = search) => {
    setLoading(true);
    setError("");
    try {
      const data = await getTheaterApprovals({
        status: nextStatus,
        search: nextSearch,
      });
      setTheaters(Array.isArray(data?.theaters) ? data.theaters : []);
      setPendingCount(Number(data?.pendingCount || 0));
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load theatre applications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getTheaterApprovals({ status: statusTab, search })
      .then((data) => {
        if (!active) return;
        setTheaters(Array.isArray(data?.theaters) ? data.theaters : []);
        setPendingCount(Number(data?.pendingCount || 0));
      })
      .catch((err) => {
        if (active) {
          setError(
            err?.response?.data?.message ||
            err?.message ||
            "Failed to load theatre applications."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [statusTab, search]);

  const handleApprove = async (theater) => {
    const isReactivate = theater.status === "suspended";
    const confirmed = window.confirm(
      isReactivate
        ? `Reactivate "${ theater.theatreName }" on FilmZone?`
        : `Approve "${ theater.theatreName }" and grant the owner Theater Admin access?`
    );
    if (!confirmed) return;

    setActionState({ id: theater._id, type: "approve" });
    try {
      await approveTheater(theater._id);
      toast.success(
        isReactivate
          ? `${ theater.theatreName } reactivated successfully!`
          : `${ theater.theatreName } approved successfully!`
      );
      await loadApprovals();
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
        err?.message ||
        `Could not ${ isReactivate ? "reactivate" : "approve" } theatre.`
      );
    } finally {
      setActionState({ id: null, type: null });
    }
  };

  const openReasonModal = (theater, mode) => {
    setModalMode(mode);
    setRejectTarget(theater);
  };

  const closeReasonModal = () => {
    if (actionState.id) return;
    setRejectTarget(null);
    setModalMode(null);
  };

  const handleReasonConfirm = async (reason) => {
    if (!rejectTarget || !modalMode) return;
    setActionState({ id: rejectTarget._id, type: modalMode });
    try {
      if (modalMode === "suspend") {
        await suspendTheater(rejectTarget._id, reason);
        toast.info(`${ rejectTarget.theatreName } has been suspended.`);
      } else {
        await rejectTheater(rejectTarget._id, reason);
        toast.info(`${ rejectTarget.theatreName } marked as rejected.`);
      }
      setRejectTarget(null);
      setModalMode(null);
      await loadApprovals();
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
        err?.message ||
        `Could not ${ modalMode } theatre.`
      );
    } finally {
      setActionState({ id: null, type: null });
    }
  };

  const isBusy = loading || Boolean(actionState.id);

  const loaderMessage =
    actionState.type === "approve"
      ? "Approving theatre and updating owner access..."
      : actionState.type === "reject"
        ? "Rejecting application and notifying owner..."
        : actionState.type === "suspend"
          ? "Suspending theatre and notifying owner..."
          : "Loading theatre applications...";

  return (
    <div className="fz-page-enter">
      {/* Header */ }
      <div className="mb-4">
        <nav aria-label="breadcrumb" className="mb-1">
          <ol className="breadcrumb mb-0 small">
            <li className="breadcrumb-item">
              <Link to="/site-admin/dashboard" className="fz-meta">
                Dashboard
              </Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Theatre Approvals
            </li>
          </ol>
        </nav>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <h1 className="fz-h2 mb-0">Theatre Approvals</h1>
          { pendingCount > 0 && (
            <span
              className="badge rounded-pill fw-semibold px-2 py-1"
              style={ {
                backgroundColor: "var(--fz-yellow-soft)",
                color: "var(--fz-yellow-ink)",
                border: "1px solid var(--fz-yellow-border)",
              } }
            >
              { pendingCount } pending
            </span>
          ) }
        </div>
        <p className="fz-meta mb-0 mt-1">
          Review theatre onboarding applications and approve, reject, or suspend
          with a reason.
        </p>
      </div>

      {/* Tabs + Search */ }
      <div className="fz-surface p-3 mb-4">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div className="fz-scroll-box">
            <div className="d-inline-flex gap-1 flex-nowrap" role="tablist">
              { STATUS_TABS.map((tab) => {
                const active = statusTab === tab.key;
                return (
                  <button
                    key={ tab.key }
                    type="button"
                    role="tab"
                    aria-selected={ active }
                    onClick={ () => handleTabChange(tab.key) }
                    className={
                      active
                        ? "fz-btn-primary fz-btn-sm"
                        : "fz-btn-ghost fz-btn-sm"
                    }
                  >
                    { tab.label }
                    { tab.key === "pending" && pendingCount > 0
                      ? ` (${ pendingCount })`
                      : "" }
                  </button>
                );
              }) }
            </div>
          </div>

          <div
            className="position-relative flex-grow-1"
            style={ { maxWidth: "340px" } }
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
              placeholder="Search theatre or city..."
              value={ search }
              onChange={ handleSearchChange }
              aria-label="Search theatre applications"
            />
          </div>
        </div>
      </div>

      {/* Data Section: Inline FilmZone Loader / Error / Empty / List */ }
      { isBusy ? (
        <div className="fz-surface overflow-hidden">
          <Loader fullScreen={ false } message={ loaderMessage } tip="" />
        </div>
      ) : error ? (
        <div className="fz-surface p-5 text-center">
          <p className="fz-alert-error-text fw-semibold mb-2">{ error }</p>
          <button
            type="button"
            className="fz-btn-outline-purple fz-btn-sm"
            onClick={ () => loadApprovals() }
          >
            Retry
          </button>
        </div>
      ) : theaters.length === 0 ? (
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
            <BadgeCheck size={ 22 } aria-hidden="true" />
          </div>
          <p className="h6 fw-semibold mb-1">No Applications Found</p>
          <p className="fz-meta mb-0">
            No { statusTab === "all" ? "" : `${ statusTab } ` }theatre applications
            match your current filter.
          </p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          { theaters.map((theater) => {
            const badge = getStatusBadgeStyle(theater.status);
            const ownerName = theater.owner?.username || theater.contactName;
            const appliedDate = theater.createdAt
              ? new Date(theater.createdAt).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
              : "";

            return (
              <div key={ theater._id } className="fz-surface p-3 p-md-4">
                <div className="d-flex flex-column flex-lg-row align-items-lg-start justify-content-between gap-3">
                  {/* Left: Theatre Info */ }
                  <div className="min-w-0 flex-grow-1">
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                      <span
                        className="d-inline-flex align-items-center justify-content-center flex-shrink-0"
                        style={ {
                          width: "34px",
                          height: "34px",
                          borderRadius: "var(--fz-radius-sm)",
                          backgroundColor: "var(--fz-purple-soft)",
                          color: "var(--fz-purple)",
                        } }
                      >
                        <Building2 size={ 17 } aria-hidden="true" />
                      </span>
                      <h2 className="h6 fw-bold mb-0 text-capitalize">
                        { theater.theatreName }
                      </h2>
                      { theater.brandName && (
                        <span className="fz-xs text-capitalize">
                          ({ theater.brandName })
                        </span>
                      ) }
                      <span
                        className="badge rounded-pill fw-semibold px-2 py-1"
                        style={ {
                          backgroundColor: badge.bg,
                          color: badge.color,
                          border: `1px solid ${ badge.border }`,
                        } }
                      >
                        { badge.label }
                      </span>
                    </div>

                    <div className="d-flex flex-wrap gap-3 small fz-meta mt-2">
                      <span className="d-inline-flex align-items-center gap-1 text-capitalize">
                        <MapPin size={ 14 } aria-hidden="true" />
                        { theater.city }, { theater.state } ({ theater.pincode })
                      </span>
                      <span className="d-inline-flex align-items-center gap-1">
                        <Monitor size={ 14 } aria-hidden="true" />
                        { theater.totalScreens }{ " " }
                        { theater.totalScreens === 1 ? "Screen" : "Screens" }
                      </span>
                      { appliedDate && <span>Applied: { appliedDate }</span> }
                    </div>

                    <p className="fz-meta small mb-2 mt-2">{ theater.address }</p>

                    <div className="d-flex flex-wrap gap-3 small fz-meta">
                      <span className="d-inline-flex align-items-center gap-1">
                        <User size={ 14 } aria-hidden="true" />
                        { ownerName }
                      </span>
                      <span className="d-inline-flex align-items-center gap-1">
                        <Mail size={ 14 } aria-hidden="true" />
                        { theater.contactEmail }
                      </span>
                      <span className="d-inline-flex align-items-center gap-1">
                        <Phone size={ 14 } aria-hidden="true" />
                        { theater.contactPhone }
                      </span>
                    </div>

                    { (theater.gstNumber || theater.licenseNumber) && (
                      <div className="d-flex flex-wrap gap-3 fz-xs mt-2">
                        { theater.gstNumber && (
                          <span>
                            <strong>GST:</strong> { theater.gstNumber }
                          </span>
                        ) }
                        { theater.licenseNumber && (
                          <span>
                            <strong>License:</strong> { theater.licenseNumber }
                          </span>
                        ) }
                      </div>
                    ) }

                    { Array.isArray(theater.amenities) &&
                      theater.amenities.length > 0 && (
                        <div className="d-flex flex-wrap gap-1 mt-2">
                          { theater.amenities.map((item) => (
                            <span
                              key={ item }
                              className="px-2 py-1 rounded-pill fz-xs fw-medium"
                              style={ {
                                backgroundColor: "var(--fz-surface-alt)",
                                border: "1px solid var(--fz-border)",
                                color: "var(--fz-text-secondary)",
                              } }
                            >
                              { item }
                            </span>
                          )) }
                        </div>
                      ) }

                    { (theater.status === "rejected" ||
                      theater.status === "suspended") &&
                      theater.rejectionReason && (
                        <div
                          className="mt-3 p-2 px-3 rounded small"
                          style={ {
                            backgroundColor: "var(--fz-error-soft)",
                            color: "var(--fz-error-ink)",
                          } }
                        >
                          <strong>
                            { theater.status === "suspended"
                              ? "Suspension Reason:"
                              : "Rejection Reason:" }
                          </strong>{ " " }
                          { theater.rejectionReason }
                        </div>
                      ) }
                  </div>

                  {/* Right: Status-Based Action Buttons */ }
                  { theater.status === "pending" && (
                    <div className="d-flex flex-wrap gap-2 flex-shrink-0">
                      <button
                        type="button"
                        className="fz-btn-primary fz-btn-sm"
                        disabled={ isBusy }
                        onClick={ () => handleApprove(theater) }
                      >
                        <CheckCircle2 size={ 15 } aria-hidden="true" />
                        <span>Approve</span>
                      </button>

                      <button
                        type="button"
                        className="fz-btn-secondary fz-btn-sm"
                        disabled={ isBusy }
                        onClick={ () => openReasonModal(theater, "reject") }
                        style={ { color: "var(--fz-error)" } }
                      >
                        <XCircle size={ 15 } aria-hidden="true" />
                        <span>Reject</span>
                      </button>
                    </div>
                  ) }

                  { theater.status === "approved" && (
                    <div className="d-flex flex-wrap gap-2 flex-shrink-0">
                      <button
                        type="button"
                        className="fz-btn-secondary fz-btn-sm"
                        disabled={ isBusy }
                        onClick={ () => openReasonModal(theater, "suspend") }
                        style={ { color: "var(--fz-error)" } }
                      >
                        <Ban size={ 15 } aria-hidden="true" />
                        <span>Suspend</span>
                      </button>
                    </div>
                  ) }

                  { theater.status === "suspended" && (
                    <div className="d-flex flex-wrap gap-2 flex-shrink-0">
                      <button
                        type="button"
                        className="fz-btn-primary fz-btn-sm"
                        disabled={ isBusy }
                        onClick={ () => handleApprove(theater) }
                      >
                        <CheckCircle2 size={ 15 } aria-hidden="true" />
                        <span>Reactivate</span>
                      </button>
                    </div>
                  ) }
                </div>
              </div>
            );
          }) }
        </div>
      ) }

      {/* Shared Reject / Suspend Reason Modal */ }
      <RejectReasonModal
        key={ `${ modalMode || "closed" }-${ rejectTarget?._id || "none" }` }
        open={ Boolean(rejectTarget) }
        theaterName={ rejectTarget?.theatreName || "" }
        title={
          modalMode === "suspend" ? "Suspend Theatre" : "Reject Application"
        }
        label={
          modalMode === "suspend" ? "Suspension Reason *" : "Rejection Reason *"
        }
        placeholder={
          modalMode === "suspend"
            ? "e.g., Compliance issue or temporary maintenance violation."
            : "e.g., Missing valid cinema license or incomplete address details."
        }
        confirmText={
          modalMode === "suspend" ? "Confirm Suspend" : "Confirm Reject"
        }
        submittingText={
          modalMode === "suspend" ? "Suspending..." : "Rejecting..."
        }
        submitting={ Boolean(rejectTarget) && actionState.id === rejectTarget._id }
        onClose={ closeReasonModal }
        onConfirm={ handleReasonConfirm }
      />
    </div>
  );
}

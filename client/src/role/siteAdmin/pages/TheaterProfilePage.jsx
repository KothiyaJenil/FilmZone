import { useEffect, useState } from "react";
import {
  Building2,
  FileText,
  Mail,
  MapPin,
  Monitor,
  Pencil,
  Phone,
  Save,
  User,
  X,
} from "lucide-react";
import { Link } from "react-router";
import { toast } from "react-toastify";
import Loader from "../../../common/components/Loader";
import { getCities } from "../../../service/cityService";
import {
  getMyTheaterProfile,
  updateMyTheaterProfile,
} from "../../../service/theaterAdminService";

const AMENITY_OPTIONS = [
  "IMAX Laser",
  "Dolby Atmos",
  "4DX",
  "3D Projection",
  "Recliner VIP",
  "Food Court",
  "Valet Parking",
  "Wheelchair Access",
];

function flattenCityList(stateGroups) {
  if (!Array.isArray(stateGroups)) return [];
  const list = [];
  stateGroups.forEach((stateDoc) => {
    const stateName = String(stateDoc?.name ?? "").trim();
    const cities = Array.isArray(stateDoc?.cities) ? stateDoc.cities : [];
    cities.forEach((cityDoc) => {
      const name = String(cityDoc?.name ?? "").trim();
      if (!name) return;
      list.push({
        id: cityDoc?._id ?? `${ stateName }-${ name }`,
        name,
        stateName,
      });
    });
  });
  return list.sort((a, b) => a.name.localeCompare(b.name));
}

function getStatusBadge(status) {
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

function buildForm(theater) {
  return {
    theatreName: theater?.theatreName ?? "",
    brandName: theater?.brandName ?? "",
    totalScreens: theater?.totalScreens ?? "",
    description: theater?.description ?? "",
    city: theater?.city ?? "",
    state: theater?.state ?? "",
    address: theater?.address ?? "",
    pincode: theater?.pincode ?? "",
    contactName: theater?.contactName ?? "",
    contactEmail: theater?.contactEmail ?? "",
    contactPhone: theater?.contactPhone ?? "",
    gstNumber: theater?.gstNumber ?? "",
    licenseNumber: theater?.licenseNumber ?? "",
    amenities: Array.isArray(theater?.amenities) ? theater.amenities : [],
  };
}

export default function TheaterProfilePage() {
  const [theater, setTheater] = useState(null);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState(() => buildForm(null));
  const [errors, setErrors] = useState({});

  const loadProfile = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getMyTheaterProfile();
      setTheater(data);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load theatre profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    Promise.all([getMyTheaterProfile(), getCities().catch(() => [])])
      .then(([theaterData, cityData]) => {
        if (!active) return;
        setTheater(theaterData);
        setCities(flattenCityList(cityData));
      })
      .catch((err) => {
        if (active) {
          setError(
            err?.response?.data?.message ||
            err?.message ||
            "Failed to load theatre profile."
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

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    clearError(field);
  };

  const handleCityChange = (e) => {
    const cityName = e.target.value;
    const match = cities.find(
      (c) => c.name.toLowerCase() === cityName.toLowerCase()
    );
    setForm((prev) => ({
      ...prev,
      city: cityName,
      state: match ? match.stateName : prev.state,
    }));
    clearError("city");
    clearError("state");
  };

  const toggleAmenity = (amenity) => {
    setForm((prev) => {
      const exists = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((a) => a !== amenity)
          : [...prev.amenities, amenity],
      };
    });
  };

  const startEditing = () => {
    setForm(buildForm(theater));
    setErrors({});
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setForm(buildForm(theater));
    setErrors({});
    setIsEditing(false);
  };

  const validate = () => {
    const next = {};
    if (!form.theatreName.trim()) next.theatreName = "Theatre name is required.";
    const screensNum = Number(form.totalScreens);
    if (!form.totalScreens || !Number.isInteger(screensNum) || screensNum < 1) {
      next.totalScreens = "Enter a valid number of screens (min 1).";
    }
    if (!form.city.trim()) next.city = "Please select a city.";
    if (!form.state.trim()) next.state = "State is required.";
    if (!form.address.trim()) next.address = "Full address is required.";
    if (!/^[1-9][0-9]{5}$/.test(form.pincode.trim())) {
      next.pincode = "Enter a valid 6-digit pincode.";
    }
    if (!form.contactName.trim()) next.contactName = "Contact name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())) {
      next.contactEmail = "Enter a valid email address.";
    }
    if (!/^[0-9+\-\s]{7,15}$/.test(form.contactPhone.trim())) {
      next.contactPhone = "Enter a valid phone number.";
    }
    return next;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSaving(true);
    try {
      const updated = await updateMyTheaterProfile({
        theatreName: form.theatreName.trim(),
        brandName: form.brandName.trim(),
        totalScreens: Number(form.totalScreens),
        description: form.description.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        address: form.address.trim(),
        pincode: form.pincode.trim(),
        contactName: form.contactName.trim(),
        contactEmail: form.contactEmail.trim(),
        contactPhone: form.contactPhone.trim(),
        gstNumber: form.gstNumber.trim().toUpperCase(),
        licenseNumber: form.licenseNumber.trim(),
        amenities: form.amenities,
      });
      setTheater(updated);
      setIsEditing(false);
      toast.success("Theatre profile updated successfully!");
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
        err?.message ||
        "Could not update theatre profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading || saving) {
    return (
      <div className="fz-surface overflow-hidden">
        <Loader
          fullScreen={ false }
          message={
            saving
              ? "Saving theatre profile changes..."
              : "Loading theatre profile..."
          }
          tip=""
        />
      </div>
    );
  }

  if (error || !theater) {
    return (
      <div className="fz-surface p-5 text-center">
        <p className="fz-alert-error-text fw-semibold mb-2">
          { error || "No theatre profile found." }
        </p>
        <button
          type="button"
          className="fz-btn-outline-purple fz-btn-sm"
          onClick={ loadProfile }
        >
          Retry
        </button>
      </div>
    );
  }

  const badge = getStatusBadge(theater.status);

  return (
    <div className="fz-page-enter" style={ { maxWidth: "960px" } }>
      {/* Header */ }
      <div className="d-flex flex-column flex-sm-row align-items-sm-end justify-content-between gap-3 mb-4">
        <div className="min-w-0">
          <nav aria-label="breadcrumb" className="mb-1">
            <ol className="breadcrumb mb-0 small">
              <li className="breadcrumb-item">
                <Link to="/theater-admin/dashboard" className="fz-meta">
                  Dashboard
                </Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                Theatre Profile
              </li>
            </ol>
          </nav>
          <div className="d-flex flex-wrap align-items-center gap-2">
            <h1 className="fz-h2 mb-0 text-capitalize">
              { theater.theatreName }
            </h1>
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
          <p className="fz-meta mb-0 mt-1">
            Manage your cinema details, location, contact info, and amenities.
          </p>
        </div>

        { !isEditing && (
          <button
            type="button"
            className="fz-btn-primary align-self-start align-self-sm-auto flex-shrink-0"
            onClick={ startEditing }
          >
            <Pencil size={ 16 } aria-hidden="true" />
            <span>Edit Details</span>
          </button>
        ) }
      </div>

      {/* Status Reason Alert (if rejected / suspended) */ }
      { (theater.status === "rejected" || theater.status === "suspended") &&
        theater.rejectionReason && (
          <div
            className="mb-4 p-3 rounded small"
            style={ {
              backgroundColor: "var(--fz-error-soft)",
              color: "var(--fz-error-ink)",
              border: "1px solid var(--fz-pink-border)",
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

      <form onSubmit={ handleSave } noValidate className="d-flex flex-column gap-4">
        {/* 1. Theatre Details */ }
        <section className="fz-surface p-3 p-sm-4">
          <div
            className="d-flex align-items-center gap-2 pb-3 mb-3 border-bottom"
            style={ { borderColor: "var(--fz-border)" } }
          >
            <Building2 size={ 18 } style={ { color: "var(--fz-purple)" } } aria-hidden="true" />
            <h2 className="fz-h3 mb-0">Theatre Details</h2>
          </div>

          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label htmlFor="tp-name" className="form-label small fw-semibold fz-meta mb-1">
                Theatre Name *
              </label>
              { isEditing ? (
                <>
                  <input
                    id="tp-name"
                    type="text"
                    className={ `form-control ${ errors.theatreName ? "is-invalid" : "" }` }
                    value={ form.theatreName }
                    onChange={ handleChange("theatreName") }
                  />
                  { errors.theatreName && (
                    <div className="invalid-feedback">{ errors.theatreName }</div>
                  ) }
                </>
              ) : (
                <div className="form-control text-capitalize fw-semibold">
                  { theater.theatreName }
                </div>
              ) }
            </div>

            <div className="col-12 col-sm-8 col-md-4">
              <label htmlFor="tp-brand" className="form-label small fw-semibold fz-meta mb-1">
                Brand / Chain
              </label>
              { isEditing ? (
                <input
                  id="tp-brand"
                  type="text"
                  className="form-control"
                  value={ form.brandName }
                  onChange={ handleChange("brandName") }
                />
              ) : (
                <div className="form-control text-capitalize">
                  { theater.brandName || "Independent" }
                </div>
              ) }
            </div>

            <div className="col-12 col-sm-4 col-md-2">
              <label htmlFor="tp-screens" className="form-label small fw-semibold fz-meta mb-1">
                Screens *
              </label>
              { isEditing ? (
                <>
                  <input
                    id="tp-screens"
                    type="number"
                    min="1"
                    className={ `form-control ${ errors.totalScreens ? "is-invalid" : "" }` }
                    value={ form.totalScreens }
                    onChange={ handleChange("totalScreens") }
                  />
                  { errors.totalScreens && (
                    <div className="invalid-feedback">{ errors.totalScreens }</div>
                  ) }
                </>
              ) : (
                <div className="form-control d-flex align-items-center gap-1">
                  <Monitor size={ 14 } className="fz-meta" aria-hidden="true" />
                  <span>{ theater.totalScreens }</span>
                </div>
              ) }
            </div>

            <div className="col-12">
              <label htmlFor="tp-desc" className="form-label small fw-semibold fz-meta mb-1">
                About Theatre
              </label>
              { isEditing ? (
                <textarea
                  id="tp-desc"
                  rows="3"
                  className="form-control"
                  value={ form.description }
                  onChange={ handleChange("description") }
                />
              ) : (
                <div className="form-control" style={ { minHeight: "64px" } }>
                  { theater.description || "No description added yet." }
                </div>
              ) }
            </div>
          </div>
        </section>

        {/* 2. Location & Address */ }
        <section className="fz-surface p-3 p-sm-4">
          <div
            className="d-flex align-items-center gap-2 pb-3 mb-3 border-bottom"
            style={ { borderColor: "var(--fz-border)" } }
          >
            <MapPin size={ 18 } style={ { color: "var(--fz-purple)" } } aria-hidden="true" />
            <h2 className="fz-h3 mb-0">Location &amp; Address</h2>
          </div>

          <div className="row g-3">
            <div className="col-12 col-sm-6 col-md-4">
              <label htmlFor="tp-city" className="form-label small fw-semibold fz-meta mb-1">
                City *
              </label>
              { isEditing ? (
                <>
                  <select
                    id="tp-city"
                    className={ `form-select text-capitalize ${ errors.city ? "is-invalid" : "" }` }
                    value={ form.city }
                    onChange={ handleCityChange }
                  >
                    <option value="">Select city...</option>
                    { cities.map((c) => (
                      <option key={ c.id } value={ c.name } className="text-capitalize">
                        { c.name }
                      </option>
                    )) }
                  </select>
                  { errors.city && (
                    <div className="invalid-feedback">{ errors.city }</div>
                  ) }
                </>
              ) : (
                <div className="form-control text-capitalize">{ theater.city }</div>
              ) }
            </div>

            <div className="col-12 col-sm-6 col-md-4">
              <label htmlFor="tp-state" className="form-label small fw-semibold fz-meta mb-1">
                State *
              </label>
              { isEditing ? (
                <>
                  <input
                    id="tp-state"
                    type="text"
                    className={ `form-control text-capitalize ${ errors.state ? "is-invalid" : "" }` }
                    value={ form.state }
                    onChange={ handleChange("state") }
                  />
                  { errors.state && (
                    <div className="invalid-feedback">{ errors.state }</div>
                  ) }
                </>
              ) : (
                <div className="form-control text-capitalize">{ theater.state }</div>
              ) }
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="tp-pincode" className="form-label small fw-semibold fz-meta mb-1">
                Pincode *
              </label>
              { isEditing ? (
                <>
                  <input
                    id="tp-pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength={ 6 }
                    className={ `form-control ${ errors.pincode ? "is-invalid" : "" }` }
                    value={ form.pincode }
                    onChange={ handleChange("pincode") }
                  />
                  { errors.pincode && (
                    <div className="invalid-feedback">{ errors.pincode }</div>
                  ) }
                </>
              ) : (
                <div className="form-control tabular-nums">{ theater.pincode }</div>
              ) }
            </div>

            <div className="col-12">
              <label htmlFor="tp-address" className="form-label small fw-semibold fz-meta mb-1">
                Full Street Address *
              </label>
              { isEditing ? (
                <>
                  <textarea
                    id="tp-address"
                    rows="2"
                    className={ `form-control ${ errors.address ? "is-invalid" : "" }` }
                    value={ form.address }
                    onChange={ handleChange("address") }
                  />
                  { errors.address && (
                    <div className="invalid-feedback">{ errors.address }</div>
                  ) }
                </>
              ) : (
                <div className="form-control">{ theater.address }</div>
              ) }
            </div>
          </div>
        </section>

        {/* 3. Contact Info */ }
        <section className="fz-surface p-3 p-sm-4">
          <div
            className="d-flex align-items-center gap-2 pb-3 mb-3 border-bottom"
            style={ { borderColor: "var(--fz-border)" } }
          >
            <User size={ 18 } style={ { color: "var(--fz-purple)" } } aria-hidden="true" />
            <h2 className="fz-h3 mb-0">Contact Information</h2>
          </div>

          <div className="row g-3">
            <div className="col-12 col-md-4">
              <label htmlFor="tp-cname" className="form-label small fw-semibold fz-meta mb-1">
                Contact Name *
              </label>
              { isEditing ? (
                <>
                  <input
                    id="tp-cname"
                    type="text"
                    className={ `form-control ${ errors.contactName ? "is-invalid" : "" }` }
                    value={ form.contactName }
                    onChange={ handleChange("contactName") }
                  />
                  { errors.contactName && (
                    <div className="invalid-feedback">{ errors.contactName }</div>
                  ) }
                </>
              ) : (
                <div className="form-control d-flex align-items-center gap-2">
                  <User size={ 14 } className="fz-meta flex-shrink-0" aria-hidden="true" />
                  <span className="text-truncate">{ theater.contactName }</span>
                </div>
              ) }
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="tp-cemail" className="form-label small fw-semibold fz-meta mb-1">
                Email Address *
              </label>
              { isEditing ? (
                <>
                  <input
                    id="tp-cemail"
                    type="email"
                    className={ `form-control ${ errors.contactEmail ? "is-invalid" : "" }` }
                    value={ form.contactEmail }
                    onChange={ handleChange("contactEmail") }
                  />
                  { errors.contactEmail && (
                    <div className="invalid-feedback">{ errors.contactEmail }</div>
                  ) }
                </>
              ) : (
                <div className="form-control d-flex align-items-center gap-2">
                  <Mail size={ 14 } className="fz-meta flex-shrink-0" aria-hidden="true" />
                  <span className="text-truncate">{ theater.contactEmail }</span>
                </div>
              ) }
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="tp-cphone" className="form-label small fw-semibold fz-meta mb-1">
                Phone Number *
              </label>
              { isEditing ? (
                <>
                  <input
                    id="tp-cphone"
                    type="tel"
                    className={ `form-control ${ errors.contactPhone ? "is-invalid" : "" }` }
                    value={ form.contactPhone }
                    onChange={ handleChange("contactPhone") }
                  />
                  { errors.contactPhone && (
                    <div className="invalid-feedback">{ errors.contactPhone }</div>
                  ) }
                </>
              ) : (
                <div className="form-control d-flex align-items-center gap-2">
                  <Phone size={ 14 } className="fz-meta flex-shrink-0" aria-hidden="true" />
                  <span>{ theater.contactPhone }</span>
                </div>
              ) }
            </div>
          </div>
        </section>

        {/* 4. Amenities & Business Info */ }
        <section className="fz-surface p-3 p-sm-4">
          <div
            className="d-flex align-items-center gap-2 pb-3 mb-3 border-bottom"
            style={ { borderColor: "var(--fz-border)" } }
          >
            <FileText size={ 18 } style={ { color: "var(--fz-purple)" } } aria-hidden="true" />
            <h2 className="fz-h3 mb-0">Amenities &amp; Verification</h2>
          </div>

          <div className="mb-4">
            <div className="form-label small fw-semibold fz-meta mb-2">
              Amenities
            </div>
            { isEditing ? (
              <div className="d-flex flex-wrap gap-2">
                { AMENITY_OPTIONS.map((amenity) => {
                  const active = form.amenities.includes(amenity);
                  return (
                    <button
                      key={ amenity }
                      type="button"
                      onClick={ () => toggleAmenity(amenity) }
                      className={
                        active
                          ? "fz-btn-primary fz-btn-sm"
                          : "fz-btn-secondary fz-btn-sm"
                      }
                    >
                      { amenity }
                    </button>
                  );
                }) }
              </div>
            ) : Array.isArray(theater.amenities) &&
              theater.amenities.length > 0 ? (
              <div className="d-flex flex-wrap gap-2">
                { theater.amenities.map((item) => (
                  <span
                    key={ item }
                    className="px-2 py-1 rounded-pill fz-xs fw-medium"
                    style={ {
                      backgroundColor: "var(--fz-purple-soft)",
                      color: "var(--fz-purple)",
                      border: "1px solid var(--fz-purple-border)",
                    } }
                  >
                    { item }
                  </span>
                )) }
              </div>
            ) : (
              <p className="fz-meta small mb-0">No amenities listed.</p>
            ) }
          </div>

          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label htmlFor="tp-gst" className="form-label small fw-semibold fz-meta mb-1">
                GST Number
              </label>
              { isEditing ? (
                <input
                  id="tp-gst"
                  type="text"
                  className="form-control text-uppercase"
                  value={ form.gstNumber }
                  onChange={ handleChange("gstNumber") }
                />
              ) : (
                <div className="form-control">
                  { theater.gstNumber || "Not added" }
                </div>
              ) }
            </div>

            <div className="col-12 col-md-6">
              <label htmlFor="tp-lic" className="form-label small fw-semibold fz-meta mb-1">
                Cinema License No.
              </label>
              { isEditing ? (
                <input
                  id="tp-lic"
                  type="text"
                  className="form-control"
                  value={ form.licenseNumber }
                  onChange={ handleChange("licenseNumber") }
                />
              ) : (
                <div className="form-control">
                  { theater.licenseNumber || "Not added" }
                </div>
              ) }
            </div>
          </div>
        </section>

        {/* Action Buttons (Edit Mode) */ }
        { isEditing && (
          <div className="d-flex flex-wrap justify-content-end gap-2 pb-4">
            <button
              type="button"
              className="fz-btn-secondary"
              onClick={ cancelEditing }
            >
              <X size={ 16 } aria-hidden="true" />
              <span>Cancel</span>
            </button>
            <button type="submit" className="fz-btn-primary">
              <Save size={ 16 } aria-hidden="true" />
              <span>Save Changes</span>
            </button>
          </div>
        ) }
      </form>
    </div>
  );
}

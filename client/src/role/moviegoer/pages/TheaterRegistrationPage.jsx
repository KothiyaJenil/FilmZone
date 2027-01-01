import { useEffect, useState } from "react";
import { Building2, CheckCircle2, FileText, MapPin, Send, Sparkles, User, } from "lucide-react";
import { Link } from "react-router";
import { toast } from "react-toastify";
import { getCities } from "../../../service/cityService";
import useAuthStore from "../../../store/useAuthStore";
import { submitTheaterRegistration } from "../../../service/theaterService";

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

function buildInitialForm(user) {
  return {
    theatreName: "",
    brandName: "",
    totalScreens: "",
    description: "",
    city: user?.moviegoerProfile?.location || "",
    state: "",
    address: "",
    pincode: "",
    contactName: user?.name || user?.username || "",
    contactEmail: user?.email || "",
    contactPhone: user?.phoneNumber || "",
    gstNumber: "",
    licenseNumber: "",
    amenities: [],
  };
}

export default function TheaterRegistrationPage() {
  const user = useAuthStore((state) => state.user);

  const [cities, setCities] = useState([]);
  const [citiesLoading, setCitiesLoading] = useState(true);
  const [form, setForm] = useState(() => buildInitialForm(user));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    getCities()
      .then((data) => {
        if (!active) return;
        const flat = flattenCityList(data);
        setCities(flat);
      })
      .catch(() => {
        if (active) setCities([]);
      })
      .finally(() => {
        if (active) setCitiesLoading(false);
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
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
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
    if (!/^[0-9]{6}$/.test(form.pincode.trim())) {
      next.pincode = "Enter a valid 6-digit pincode.";
    }
    if (!form.contactName.trim()) next.contactName = "Contact name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())) {
      next.contactEmail = "Enter a valid email address.";
    }
    if (!/^[0-9+\-\s]{7,15}$/.test(form.contactPhone.trim())) {
      next.contactPhone = "Enter a valid phone number.";
    }

    const gst = form.gstNumber.trim().toUpperCase();
    if (!gst) {
      next.gstNumber = "GST number is required.";
    } else if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gst)) {
      next.gstNumber = "Enter a valid 15-character GST number (e.g., 24ABCDE1234F1Z5).";
    }
    if (!form.licenseNumber.trim()) {
      next.licenseNumber = "Cinema license number is required.";
    }
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please fill all required fields correctly.");
      return;
    }

    setSubmitting(true);
    try {
      await submitTheaterRegistration({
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
      setSubmitted(true);
      toast.success("Theatre application submitted for review!");
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
        err?.message ||
        "Could not submit application. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="container-xl py-5 fz-page-enter" style={ { maxWidth: "600px" } }>
        <div className="fz-surface p-4 p-sm-5 text-center">
          <div
            className="d-inline-flex align-items-center justify-content-center mb-3"
            style={ {
              width: "64px",
              height: "64px",
              borderRadius: "50%",
              backgroundColor: "var(--fz-success-soft)",
              color: "var(--fz-success)",
            } }
          >
            <CheckCircle2 size={ 32 } aria-hidden="true" />
          </div>
          <h1 className="fz-h2 mb-2">Application Submitted!</h1>
          <p className="fz-meta mb-4">
            Your theatre registration for{ " " }
            <strong style={ { color: "var(--fz-text)" } }>
              { form.theatreName }
            </strong>{ " " }
            is now pending review by the FilmZone Site Admin team. We&apos;ll
            notify you at <strong>{ form.contactEmail }</strong> once approved.
          </p>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            <Link to="/" className="fz-btn-primary">
              Back to Home
            </Link>
            <Link to="/movies" className="fz-btn-outline-purple">
              Browse Movies
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-xl py-4 fz-page-enter" style={ { maxWidth: "920px" } }>
      {/* Hero Header */ }
      <div className="mb-4">
        <span
          className="d-inline-flex align-items-center gap-1 px-2 py-1 rounded-pill small fw-semibold mb-2"
          style={ {
            backgroundColor: "var(--fz-purple-soft)",
            color: "var(--fz-purple)",
            border: "1px solid var(--fz-purple-border)",
          } }
        >
          <Sparkles size={ 13 } aria-hidden="true" />
          <span>Partner With FilmZone</span>
        </span>
        <h1 className="fz-h1 mb-1">Register Your Theatre</h1>
        <p className="fz-meta mb-0">
          List your cinema on FilmZone to manage screens, live seat layouts,
          showtimes, and ticket bookings online.
        </p>
      </div>

      <form onSubmit={ handleSubmit } noValidate className="d-flex flex-column gap-4">
        {/* Section 1: Theatre Identity */ }
        <section className="fz-surface p-3 p-sm-4">
          <div
            className="d-flex align-items-center gap-2 pb-3 mb-3 border-bottom"
            style={ { borderColor: "var(--fz-border)" } }
          >
            <Building2 size={ 18 } style={ { color: "var(--fz-purple)" } } aria-hidden="true" />
            <h2 className="fz-h3 mb-0">1. Theatre Details</h2>
          </div>

          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label htmlFor="tr-name" className="form-label small fw-semibold mb-1">
                Theatre Name *
              </label>
              <input
                id="tr-name"
                type="text"
                className={ `form-control ${ errors.theatreName ? "is-invalid" : "" }` }
                value={ form.theatreName }
                onChange={ handleChange("theatreName") }
                placeholder="e.g., Grand Luxe Cinemas"
                disabled={ submitting }
              />
              { errors.theatreName && (
                <div className="invalid-feedback">{ errors.theatreName }</div>
              ) }
            </div>

            <div className="col-12 col-sm-8 col-md-4">
              <label htmlFor="tr-brand" className="form-label small fw-semibold mb-1">
                Brand / Chain <span className="fz-xs fw-normal">(Optional)</span>
              </label>
              <input
                id="tr-brand"
                type="text"
                className="form-control"
                value={ form.brandName }
                onChange={ handleChange("brandName") }
                placeholder="e.g., PVR / Independent"
                disabled={ submitting }
              />
            </div>

            <div className="col-12 col-sm-4 col-md-2">
              <label htmlFor="tr-screens" className="form-label small fw-semibold mb-1">
                Screens *
              </label>
              <input
                id="tr-screens"
                type="number"
                min="1"
                className={ `form-control ${ errors.totalScreens ? "is-invalid" : "" }` }
                value={ form.totalScreens }
                onChange={ handleChange("totalScreens") }
                placeholder="e.g., 4"
                disabled={ submitting }
              />
              { errors.totalScreens && (
                <div className="invalid-feedback">{ errors.totalScreens }</div>
              ) }
            </div>

            <div className="col-12">
              <label htmlFor="tr-desc" className="form-label small fw-semibold mb-1">
                About Theatre <span className="fz-xs fw-normal">(Optional)</span>
              </label>
              <textarea
                id="tr-desc"
                rows="3"
                className="form-control"
                value={ form.description }
                onChange={ handleChange("description") }
                placeholder="Briefly describe your cinema experience, sound systems, or seating..."
                disabled={ submitting }
              />
            </div>
          </div>
        </section>

        {/* Section 2: Location & Address */ }
        <section className="fz-surface p-3 p-sm-4">
          <div
            className="d-flex align-items-center gap-2 pb-3 mb-3 border-bottom"
            style={ { borderColor: "var(--fz-border)" } }
          >
            <MapPin size={ 18 } style={ { color: "var(--fz-purple)" } } aria-hidden="true" />
            <h2 className="fz-h3 mb-0">2. Location &amp; Address</h2>
          </div>

          <div className="row g-3">
            <div className="col-12 col-sm-6 col-md-4">
              <label htmlFor="tr-city" className="form-label small fw-semibold mb-1">
                City *
              </label>
              <select
                id="tr-city"
                className={ `form-select text-capitalize ${ errors.city ? "is-invalid" : ""
                  }` }
                value={ form.city }
                onChange={ handleCityChange }
                disabled={ submitting || citiesLoading }
              >
                <option value="">
                  { citiesLoading ? "Loading cities..." : "Select city..." }
                </option>
                { cities.map((c) => (
                  <option key={ c.id } value={ c.name } className="text-capitalize">
                    { c.name }
                  </option>
                )) }
              </select>
              { errors.city && <div className="invalid-feedback">{ errors.city }</div> }
            </div>

            <div className="col-12 col-sm-6 col-md-4">
              <label htmlFor="tr-state" className="form-label small fw-semibold mb-1">
                State *
              </label>
              <input
                id="tr-state"
                type="text"
                className={ `form-control text-capitalize ${ errors.state ? "is-invalid" : ""
                  }` }
                value={ form.state }
                onChange={ handleChange("state") }
                placeholder="Auto-filled from city"
                disabled={ submitting }
              />
              { errors.state && <div className="invalid-feedback">{ errors.state }</div> }
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="tr-pincode" className="form-label small fw-semibold mb-1">
                Pincode *
              </label>
              <input
                id="tr-pincode"
                type="text"
                inputMode="numeric"
                maxLength={ 6 }
                className={ `form-control ${ errors.pincode ? "is-invalid" : "" }` }
                value={ form.pincode }
                onChange={ handleChange("pincode") }
                placeholder="e.g., 360001"
                disabled={ submitting }
              />
              { errors.pincode && (
                <div className="invalid-feedback">{ errors.pincode }</div>
              ) }
            </div>

            <div className="col-12">
              <label htmlFor="tr-address" className="form-label small fw-semibold mb-1">
                Full Street Address *
              </label>
              <textarea
                id="tr-address"
                rows="2"
                className={ `form-control ${ errors.address ? "is-invalid" : "" }` }
                value={ form.address }
                onChange={ handleChange("address") }
                placeholder="Mall name, floor, street, landmark..."
                disabled={ submitting }
              />
              { errors.address && (
                <div className="invalid-feedback">{ errors.address }</div>
              ) }
            </div>
          </div>
        </section>

        {/* Section 3: Contact Details */ }
        <section className="fz-surface p-3 p-sm-4">
          <div
            className="d-flex align-items-center gap-2 pb-3 mb-3 border-bottom"
            style={ { borderColor: "var(--fz-border)" } }
          >
            <User size={ 18 } style={ { color: "var(--fz-purple)" } } aria-hidden="true" />
            <h2 className="fz-h3 mb-0">3. Owner / Manager Contact</h2>
          </div>

          <div className="row g-3">
            <div className="col-12 col-md-4">
              <label htmlFor="tr-cname" className="form-label small fw-semibold mb-1">
                Contact Name *
              </label>
              <input
                id="tr-cname"
                type="text"
                className={ `form-control ${ errors.contactName ? "is-invalid" : "" }` }
                value={ form.contactName }
                onChange={ handleChange("contactName") }
                placeholder="Full name"
                disabled={ submitting }
              />
              { errors.contactName && (
                <div className="invalid-feedback">{ errors.contactName }</div>
              ) }
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="tr-cemail" className="form-label small fw-semibold mb-1">
                Email Address *
              </label>
              <input
                id="tr-cemail"
                type="email"
                className={ `form-control ${ errors.contactEmail ? "is-invalid" : "" }` }
                value={ form.contactEmail }
                onChange={ handleChange("contactEmail") }
                placeholder="manager@cinema.com"
                disabled={ submitting }
              />
              { errors.contactEmail && (
                <div className="invalid-feedback">{ errors.contactEmail }</div>
              ) }
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="tr-cphone" className="form-label small fw-semibold mb-1">
                Phone Number *
              </label>
              <input
                id="tr-cphone"
                type="tel"
                className={ `form-control ${ errors.contactPhone ? "is-invalid" : "" }` }
                value={ form.contactPhone }
                onChange={ handleChange("contactPhone") }
                placeholder="+91 98765 43210"
                disabled={ submitting }
              />
              { errors.contactPhone && (
                <div className="invalid-feedback">{ errors.contactPhone }</div>
              ) }
            </div>
          </div>
        </section>

        {/* Section 4: Amenities & Business Verification */ }
        <section className="fz-surface p-3 p-sm-4">
          <div
            className="d-flex align-items-center gap-2 pb-3 mb-3 border-bottom"
            style={ { borderColor: "var(--fz-border)" } }
          >
            <FileText size={ 18 } style={ { color: "var(--fz-purple)" } } aria-hidden="true" />
            <h2 className="fz-h3 mb-0">4. Amenities &amp; Verification</h2>
          </div>

          <div className="mb-4">
            <div className="form-label small fw-semibold mb-2">
              Available Amenities
            </div>
            <div className="d-flex flex-wrap gap-2">
              { AMENITY_OPTIONS.map((amenity) => {
                const active = form.amenities.includes(amenity);
                return (
                  <button
                    key={ amenity }
                    type="button"
                    onClick={ () => toggleAmenity(amenity) }
                    disabled={ submitting }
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
          </div>

          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label htmlFor="tr-gst" className="form-label small fw-semibold mb-1">
                GST Number
              </label>
              <input
                id="tr-gst"
                type="text"
                maxLength={ 15 }
                className={ `form-control text-uppercase ${ errors.gstNumber ? "is-invalid" : ""
                  }` }
                value={ form.gstNumber }
                onChange={ handleChange("gstNumber") }
                placeholder="e.g., 24ABCDE1234F1Z5"
                disabled={ submitting }
                required
              />
              { errors.gstNumber && (
                <div className="invalid-feedback">{ errors.gstNumber }</div>
              ) }
            </div>

            <div className="col-12 col-md-6">
              <label htmlFor="tr-lic" className="form-label small fw-semibold mb-1">
                Cinema License No.
              </label>
              <input
                id="tr-lic"
                type="text"
                className={ `form-control ${ errors.licenseNumber ? "is-invalid" : ""
                  }` }
                value={ form.licenseNumber }
                onChange={ handleChange("licenseNumber") }
                placeholder="Enter license or registration number"
                disabled={ submitting }
                required
              />
              { errors.licenseNumber && (
                <div className="invalid-feedback">{ errors.licenseNumber }</div>
              ) }
            </div>
          </div>
        </section>

        {/* Actions */ }
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pb-4">
          <Link to="/" className="fz-btn-secondary">
            Cancel
          </Link>
          <button
            type="submit"
            className="fz-btn-primary fz-btn-lg"
            disabled={ submitting }
          >
            <Send size={ 16 } aria-hidden="true" />
            <span>{ submitting ? "Submitting..." : "Submit Application" }</span>
          </button>
        </div>
      </form>
    </div>
  );
}

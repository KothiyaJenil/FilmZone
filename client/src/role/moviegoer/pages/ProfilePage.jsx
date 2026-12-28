import { useEffect, useState } from "react";
import {
  Calendar,
  Heart,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Save,
  User,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import { getProfile, updateProfile } from "../../../service/profileService";
import useAuthStore from "../../../store/useAuthStore";
import PageTitle from "../../../common/components/PageTitle";

const GENDER_OPTIONS = [
  { value: "", label: "Select gender" },
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Other" },
];

const MARRIED_OPTIONS = [
  { value: "", label: "Select status" },
  { value: "married", label: "Married" },
  { value: "unmarried", label: "Unmarried" },
];

function formatDateInput(value) {
  if (!value) return "";
  const str = String(value);
  return str.length >= 10 ? str.slice(0, 10) : str;
}

function formatDisplayDate(value) {
  if (!value) return "Not added";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "Not added";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function labelFromOptions(options, value) {
  const match = options.find((opt) => opt.value === value && opt.value !== "");
  return match ? match.label : "Not added";
}

function readProfileData(profile) {
  const nested = profile?.moviegoerProfile ?? {};
  return {
    name: profile?.name || profile?.username || "Moviegoer",
    email: profile?.email || "",
    avatar: profile?.avatar || profile?.profilePicture || "",
    phoneNumber: profile?.phoneNumber || "",
    dateOfBirth: nested.dateOfBirth ?? profile?.dateOfBirth ?? null,
    gender: nested.gender ?? profile?.gender ?? "",
    marriedStatus: nested.marriedStatus ?? profile?.marriedStatus ?? "",
    anniversaryDate: nested.anniversaryDate ?? profile?.anniversaryDate ?? null,
    location: nested.location ?? profile?.location ?? "",
  };
}

function buildForm(data) {
  return {
    username: data.name || "",
    phoneNumber: data.phoneNumber || "",
    dateOfBirth: formatDateInput(data.dateOfBirth),
    gender: data.gender || "",
    marriedStatus: data.marriedStatus || "",
    anniversaryDate: formatDateInput(data.anniversaryDate),
  };
}

export default function ProfilePage() {
  const authUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const [profileDoc, setProfileDoc] = useState(authUser);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState(() => buildForm(readProfileData(authUser)));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getProfile()
      .then((data) => {
        if (!active || !data) return;
        setProfileDoc(data);
        if (setUser) setUser(data);
      })
      .catch(() => {
        // Keep authUser data if profile fetch fails temporarily
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [setUser]);

  // Keep location in sync when user changes city from navbar
  const liveProfile = readProfileData(profileDoc || authUser);
  const liveLocation =
    readProfileData(authUser).location || liveProfile.location;

  const startEditing = () => {
    setForm(buildForm(liveProfile));
    setErrors({});
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setForm(buildForm(liveProfile));
    setErrors({});
    setIsEditing(false);
  };

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({
      ...prev,
      [field]: value,
      ...(field === "marriedStatus" && value !== "married"
        ? { anniversaryDate: "" }
        : {}),
    }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    const cleanedName = form.username.trim();
    if (!cleanedName) {
      nextErrors.username = "Full name is required.";
    }

    const cleanedPhone = form.phoneNumber.trim();
    if (cleanedPhone && !/^[0-9+\-\s]{7,15}$/.test(cleanedPhone)) {
      nextErrors.phoneNumber = "Enter a valid phone number.";
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    if (form.dateOfBirth && form.dateOfBirth > todayStr) {
      nextErrors.dateOfBirth = "Date of birth cannot be in the future.";
    }

    if (
      form.marriedStatus === "married" &&
      form.anniversaryDate &&
      form.anniversaryDate > todayStr
    ) {
      nextErrors.anniversaryDate = "Anniversary date cannot be in the future.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    try {
      const updated = await updateProfile({
        username: cleanedName,
        phoneNumber: cleanedPhone,
        dateOfBirth: form.dateOfBirth || null,
        gender: form.gender || null,
        marriedStatus: form.marriedStatus || null,
        anniversaryDate:
          form.marriedStatus === "married"
            ? form.anniversaryDate || null
            : null,
      });

      if (updated) {
        setProfileDoc(updated);
        if (setUser) setUser(updated);
      }

      setIsEditing(false);
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
        err?.message ||
        "Could not update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading && !liveProfile.email) {
    return (
      <div className="container-xl py-4" style={ { maxWidth: "860px" } }>
        <div className="fz-skeleton mb-4" style={ { height: "110px" } } />
        <div className="fz-skeleton" style={ { height: "320px" } } />
      </div>
    );
  }

  return (
    <>
      <PageTitle title={"profile"}/>
      <div className="container-xl py-4 fz-page-enter" style={ { maxWidth: "860px" } }>
        {/* Header Card */ }
        <div className="fz-surface p-3 p-sm-4 mb-4">
          <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3 min-w-0">
              <div
                className="rounded-circle overflow-hidden d-flex align-items-center justify-content-center flex-shrink-0"
                style={ {
                  width: "68px",
                  height: "68px",
                  backgroundColor: "var(--fz-purple-soft)",
                  color: "var(--fz-purple)",
                  border: "2px solid var(--fz-purple-border)",
                } }
              >
                { liveProfile.avatar ? (
                  <img
                    src={ liveProfile.avatar }
                    alt={ liveProfile.name }
                    className="w-100 h-100 object-fit-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <User size={ 28 } aria-hidden="true" />
                ) }
              </div>

              <div className="min-w-0">
                <h1 className="fz-h2 text-truncate mb-1">{ liveProfile.name }</h1>
                <p className="fz-meta d-flex align-items-center gap-1 mb-0 text-truncate">
                  <Mail size={ 14 } className="flex-shrink-0" aria-hidden="true" />
                  <span className="text-truncate">{ liveProfile.email }</span>
                </p>
              </div>
            </div>

            { !isEditing && (
              <button
                type="button"
                className="fz-btn-primary align-self-start align-self-sm-auto flex-shrink-0"
                onClick={ startEditing }
              >
                <Pencil size={ 16 } aria-hidden="true" />
                <span>Edit Profile</span>
              </button>
            ) }
          </div>
        </div>

        {/* Personal Details Card */ }
        <div className="fz-surface p-3 p-sm-4">
          <div className="d-flex align-items-center justify-content-between gap-2 pb-3 mb-3 border-bottom" style={ { borderColor: "var(--fz-border)" } }>
            <h2 className="fz-h3 mb-0">Profile Details</h2>
            <span className="fz-xs">
              { isEditing ? "Editing profile" : "Account information" }
            </span>
          </div>

          <form onSubmit={ handleSave } noValidate>
            <div className="row g-3">
              {/* Name (Read-only) */ }
              {/* Full Name */ }
              <div className="col-12 col-md-6">
                <label
                  htmlFor="profile-username"
                  className="form-label small fw-semibold fz-meta mb-1"
                >
                  Full Name *
                </label>
                { isEditing ? (
                  <div>
                    <input
                      id="profile-username"
                      type="text"
                      className={ `form-control ${ errors.username ? "is-invalid" : ""
                        }` }
                      value={ form.username }
                      onChange={ handleChange("username") }
                      placeholder="Enter your full name"
                      disabled={ saving }
                    />
                    { errors.username && (
                      <div className="invalid-feedback">{ errors.username }</div>
                    ) }
                  </div>
                ) : (
                  <div className="form-control d-flex align-items-center gap-2">
                    <User size={ 15 } className="fz-meta flex-shrink-0" aria-hidden="true" />
                    <span className="text-truncate">{ liveProfile.name }</span>
                  </div>
                ) }
              </div>

              {/* Email (Read-only) */ }
              <div className="col-12 col-md-6">
                <label className="form-label small fw-semibold fz-meta mb-1">
                  Email Address
                </label>
                <div
                  className="form-control d-flex align-items-center gap-2"
                  style={ {
                    backgroundColor: "var(--fz-surface-alt)",
                    color: "var(--fz-text-secondary)",
                  } }
                >
                  <Mail size={ 15 } className="flex-shrink-0" aria-hidden="true" />
                  <span className="text-truncate">{ liveProfile.email }</span>
                </div>
              </div>

              {/* Location (Read-only — updated from Navbar CityPicker) */ }
              <div className="col-12 col-md-6">
                <label className="form-label small fw-semibold fz-meta mb-1">
                  Location (City)
                </label>
                <div
                  className="form-control d-flex align-items-center gap-2"
                  style={ {
                    backgroundColor: "var(--fz-surface-alt)",
                    color: liveLocation
                      ? "var(--fz-text)"
                      : "var(--fz-text-secondary)",
                  } }
                >
                  <MapPin
                    size={ 15 }
                    className="flex-shrink-0"
                    style={ { color: "var(--fz-purple)" } }
                    aria-hidden="true"
                  />
                  <span className="text-capitalize text-truncate">
                    { liveLocation || "Not selected" }
                  </span>
                </div>
                <div className="fz-xs mt-1">
                  Change your city using the City selector in the navbar.
                </div>
              </div>

              {/* Phone Number */ }
              <div className="col-12 col-md-6">
                <label
                  htmlFor="profile-phone"
                  className="form-label small fw-semibold fz-meta mb-1"
                >
                  Phone Number
                </label>
                { isEditing ? (
                  <div>
                    <input
                      id="profile-phone"
                      type="tel"
                      className={ `form-control ${ errors.phoneNumber ? "is-invalid" : ""
                        }` }
                      value={ form.phoneNumber }
                      onChange={ handleChange("phoneNumber") }
                      placeholder="e.g., +91 98765 43210"
                      disabled={ saving }
                    />
                    { errors.phoneNumber && (
                      <div className="invalid-feedback">{ errors.phoneNumber }</div>
                    ) }
                  </div>
                ) : (
                  <div className="form-control d-flex align-items-center gap-2">
                    <Phone
                      size={ 15 }
                      className="fz-meta flex-shrink-0"
                      aria-hidden="true"
                    />
                    <span>{ liveProfile.phoneNumber || "Not added" }</span>
                  </div>
                ) }
              </div>

              {/* Gender */ }
              <div className="col-12 col-md-6">
                <label
                  htmlFor="profile-gender"
                  className="form-label small fw-semibold fz-meta mb-1"
                >
                  Gender
                </label>
                { isEditing ? (
                  <select
                    id="profile-gender"
                    className="form-select"
                    value={ form.gender }
                    onChange={ handleChange("gender") }
                    disabled={ saving }
                  >
                    { GENDER_OPTIONS.map((opt) => (
                      <option key={ opt.value } value={ opt.value }>
                        { opt.label }
                      </option>
                    )) }
                  </select>
                ) : (
                  <div className="form-control">
                    { labelFromOptions(GENDER_OPTIONS, liveProfile.gender) }
                  </div>
                ) }
              </div>

              {/* Date of Birth */ }
              <div className="col-12 col-md-6">
                <label
                  htmlFor="profile-dob"
                  className="form-label small fw-semibold fz-meta mb-1"
                >
                  Date of Birth
                </label>
                { isEditing ? (
                  <>
                    <input
                      id="profile-dob"
                      type="date"
                      className={ `form-control ${ errors.dateOfBirth ? "is-invalid" : ""
                        }` }
                      value={ form.dateOfBirth }
                      onChange={ handleChange("dateOfBirth") }
                      disabled={ saving }
                    />
                    { errors.dateOfBirth && (
                      <div className="invalid-feedback">{ errors.dateOfBirth }</div>
                    ) }
                  </>
                ) : (
                  <div className="form-control d-flex align-items-center gap-2">
                    <Calendar
                      size={ 15 }
                      className="fz-meta flex-shrink-0"
                      aria-hidden="true"
                    />
                    <span>{ formatDisplayDate(liveProfile.dateOfBirth) }</span>
                  </div>
                ) }
              </div>

              {/* Married Status */ }
              <div className="col-12 col-md-6">
                <label
                  htmlFor="profile-married"
                  className="form-label small fw-semibold fz-meta mb-1"
                >
                  Marital Status
                </label>
                { isEditing ? (
                  <select
                    id="profile-married"
                    className="form-select"
                    value={ form.marriedStatus }
                    onChange={ handleChange("marriedStatus") }
                    disabled={ saving }
                  >
                    { MARRIED_OPTIONS.map((opt) => (
                      <option key={ opt.value } value={ opt.value }>
                        { opt.label }
                      </option>
                    )) }
                  </select>
                ) : (
                  <div className="form-control d-flex align-items-center gap-2">
                    <Heart
                      size={ 15 }
                      className="fz-meta flex-shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      { labelFromOptions(MARRIED_OPTIONS, liveProfile.marriedStatus) }
                    </span>
                  </div>
                ) }
              </div>

              {/* Anniversary Date (only when Married) */ }
              { (isEditing
                ? form.marriedStatus === "married"
                : liveProfile.marriedStatus === "married") && (
                  <div className="col-12 col-md-6 fz-fade-in">
                    <label
                      htmlFor="profile-anniversary"
                      className="form-label small fw-semibold fz-meta mb-1"
                    >
                      Anniversary Date
                    </label>
                    { isEditing ? (
                      <>
                        <input
                          id="profile-anniversary"
                          type="date"
                          className={ `form-control ${ errors.anniversaryDate ? "is-invalid" : ""
                            }` }
                          value={ form.anniversaryDate }
                          onChange={ handleChange("anniversaryDate") }
                          disabled={ saving }
                        />
                        { errors.anniversaryDate && (
                          <div className="invalid-feedback">
                            { errors.anniversaryDate }
                          </div>
                        ) }
                      </>
                    ) : (
                      <div className="form-control d-flex align-items-center gap-2">
                        <Calendar
                          size={ 15 }
                          className="fz-meta flex-shrink-0"
                          aria-hidden="true"
                        />
                        <span>{ formatDisplayDate(liveProfile.anniversaryDate) }</span>
                      </div>
                    ) }
                  </div>
                ) }
            </div>

            {/* Save / Cancel */ }
            { isEditing && (
              <div
                className="d-flex flex-wrap justify-content-end gap-2 mt-4 pt-3 border-top"
                style={ { borderColor: "var(--fz-border)" } }
              >
                <button
                  type="button"
                  className="fz-btn-secondary fz-btn-sm"
                  onClick={ cancelEditing }
                  disabled={ saving }
                >
                  <X size={ 15 } aria-hidden="true" />
                  <span>Cancel</span>
                </button>
                <button
                  type="submit"
                  className="fz-btn-primary fz-btn-sm"
                  disabled={ saving }
                >
                  <Save size={ 15 } aria-hidden="true" />
                  <span>{ saving ? "Saving..." : "Save Changes" }</span>
                </button>
              </div>
            ) }
          </form>
        </div>
      </div>
    </>
  );
}

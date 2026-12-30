import {
  clearGuestCity,
  getGuestCity,
  GUEST_CITY_EVENT,
} from "../../../utils/guestCity";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  Building2,
  MapPin,
  Monitor,
  Search,
} from "lucide-react";
import Loader from "../../../common/components/Loader";
import useAuthStore from "../../../store/useAuthStore";
import { getPublicTheaters } from "../../../service/theaterAdminService";


export default function MovieTheatersPage() {
  const user = useAuthStore((s) => s.user);
  const isLoggedIn = Boolean(user?.id || user?._id);
  const navbarCity = (
    user?.moviegoerProfile?.location ||
    user?.location ||
    ""
  ).trim();

  const [guestCityState, setGuestCityState] = useState(() => getGuestCity());
  const [search, setSearch] = useState("");
  const [city, setCity] = useState(() =>
    isLoggedIn ? navbarCity : getGuestCity()
  );
  const [theaters, setTheaters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Listen for guest city updates from MoviegoerNavbar (no page refresh needed)
  useEffect(() => {
    const onGuestCityChange = (e) => {
      setGuestCityState(String(e?.detail ?? getGuestCity()).trim());
    };
    window.addEventListener(GUEST_CITY_EVENT, onGuestCityChange);
    return () =>
      window.removeEventListener(GUEST_CITY_EVENT, onGuestCityChange);
  }, []);

  useEffect(() => {
    let active = true;

    // Logged in -> ALWAYS fetch city from user collection and clear localStorage
    if (isLoggedIn) {
      clearGuestCity();

      getPublicTheaters()
        .then((res) => {
          if (!active) return;
          const payload = res?.data ?? {};
          setCity(String(payload.city || "").trim());
          setTheaters(Array.isArray(payload.theaters) ? payload.theaters : []);
          setError("");
        })
        .catch((err) => {
          if (!active) return;
          setError(
            err?.response?.data?.message ||
            err?.message ||
            "Failed to load theaters."
          );
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } else if (guestCityState) {
      // Guest with localStorage city -> fetch theaters for guest city
      getPublicTheaters({ city: guestCityState })
        .then((res) => {
          if (!active) return;
          const payload = res?.data ?? {};
          setCity(guestCityState);
          setTheaters(Array.isArray(payload.theaters) ? payload.theaters : []);
          setError("");
        })
        .catch((err) => {
          if (!active) return;
          setError(
            err?.response?.data?.message ||
            err?.message ||
            "Failed to load theaters."
          );
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } else {
      // Guest with no city selected -> stop loading without fetching all theaters
      Promise.resolve().then(() => {
        if (!active) return;
        setCity("");
        setTheaters([]);
        setLoading(false);
      });
    }

    return () => {
      active = false;
    };
  }, [isLoggedIn, navbarCity, guestCityState]);

  const selectedCity = isLoggedIn ? city || navbarCity : city;

  const filteredTheaters = useMemo(() => {
    if (!selectedCity) return [];
    const q = search.trim().toLowerCase();
    if (!q) return theaters;
    return theaters.filter((t) =>
      [t.theatreName, t.brandName, t.address]
        .filter(Boolean)
        .some((val) => val.toLowerCase().includes(q))
    );
  }, [theaters, search, selectedCity]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    const guestCity = isLoggedIn ? "" : guestCityState;
    getPublicTheaters(guestCity ? { city: guestCity } : undefined)
      .then((res) => {
        const payload = res?.data ?? {};
        setCity(isLoggedIn ? String(payload.city || "").trim() : guestCity);
        setTheaters(Array.isArray(payload.theaters) ? payload.theaters : []);
      })
      .catch((err) => {
        setError(
          err?.response?.data?.message ||
          err?.message ||
          "Failed to load theaters."
        );
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="container py-4 fz-page-enter">
      {/* Header */ }
      <div className="mb-4">
        <h1 className="fz-h2 mb-1">
          { selectedCity ? `Theaters in ${ selectedCity }` : "Theaters" }
        </h1>
        <p className="fz-meta mb-0">
          { selectedCity
            ? `Showing cinemas in ${ selectedCity }. Pick a theater to view active movies and showtimes.`
            : "Select your city from the navbar to see theaters near you." }
        </p>
      </div>

      {/* States: Loading -> No City Selected -> Error -> Empty -> Grid */ }
      { loading ? (
        <div className="fz-surface overflow-hidden">
          <Loader fullScreen={ false } message="Loading theaters..." tip="" />
        </div>
      ) : !selectedCity ? (
        <div className="fz-surface p-5 text-center">
          <div
            className="d-inline-flex align-items-center justify-content-center mb-3"
            style={ {
              width: "52px",
              height: "52px",
              borderRadius: "50%",
              backgroundColor: "var(--fz-purple-soft)",
              color: "var(--fz-purple)",
            } }
          >
            <MapPin size={ 24 } aria-hidden="true" />
          </div>
          <p className="h6 fw-semibold mb-1">Please Select Your City</p>
          <p className="fz-meta mb-0">
            Choose your city using the city picker in the top navbar to view
            theaters in your area.
          </p>
        </div>
      ) : error ? (
        <div className="fz-surface p-5 text-center">
          <p className="fz-alert-error-text fw-semibold mb-2">{ error }</p>
          <button
            type="button"
            className="fz-btn-outline-purple fz-btn-sm"
            onClick={ handleRetry }
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          {/* Search Bar */ }
          <div className="fz-surface p-3 mb-4 d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
            <div
              className="position-relative flex-grow-1"
              style={ { maxWidth: "420px" } }
            >
              <Search
                size={ 15 }
                aria-hidden="true"
                className="position-absolute top-50 translate-middle-y ms-3"
                style={ { color: "var(--fz-text-muted)" } }
              />
              <input
                type="text"
                className="form-control fz-input ps-5"
                placeholder={ `Search theaters in ${ selectedCity }...` }
                value={ search }
                onChange={ (e) => setSearch(e.target.value) }
              />
            </div>
            <span className="fz-xs">
              <strong>{ filteredTheaters.length }</strong>{ " " }
              { filteredTheaters.length === 1 ? "theater" : "theaters" } in{ " " }
              { selectedCity }
            </span>
          </div>

          {/* Empty or Theater Cards Grid */ }
          { filteredTheaters.length === 0 ? (
            <div className="fz-surface p-5 text-center">
              <div
                className="d-inline-flex align-items-center justify-content-center mb-3"
                style={ {
                  width: "52px",
                  height: "52px",
                  borderRadius: "50%",
                  backgroundColor: "var(--fz-purple-soft)",
                  color: "var(--fz-purple)",
                } }
              >
                <Building2 size={ 24 } aria-hidden="true" />
              </div>
              <p className="h6 fw-semibold mb-1">
                No theaters available in { selectedCity }
              </p>
              <p className="fz-meta mb-0">
                Try changing your city from the navbar picker or check back
                soon.
              </p>
            </div>
          ) : (
            <div className="row g-3">
              { filteredTheaters.map((theater) => (
                <div key={ theater._id } className="col-12 col-md-6 col-xl-4">
                  <Link
                    to={ `/theaters/${ theater._id }` }
                    className="fz-surface fz-surface-hover h-100 p-3 p-md-4 d-flex flex-column justify-content-between gap-3 text-decoration-none"
                    style={ { color: "var(--fz-text)" } }
                  >
                    <div>
                      <div className="d-flex align-items-start gap-3 mb-2">
                        <div
                          className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                          style={ {
                            width: "44px",
                            height: "44px",
                            backgroundColor: "var(--fz-purple-soft)",
                            color: "var(--fz-purple)",
                          } }
                        >
                          <Building2 size={ 20 } aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <h2 className="h6 fw-bold mb-0 text-truncate">
                            { theater.theatreName }
                          </h2>
                          <div className="fz-xs">
                            { theater.brandName || theater.city }
                          </div>
                        </div>
                      </div>

                      <div className="fz-xs d-flex flex-column gap-1 mb-3">
                        <span className="d-inline-flex align-items-start gap-1">
                          <MapPin
                            size={ 13 }
                            className="mt-1 flex-shrink-0"
                            aria-hidden="true"
                          />
                          <span>
                            { theater.address }, { theater.city }, { theater.state } -{ " " }
                            { theater.pincode }
                          </span>
                        </span>
                        <span className="d-inline-flex align-items-center gap-1">
                          <Monitor size={ 13 } aria-hidden="true" />
                          { theater.totalScreens } Screens
                        </span>
                      </div>

                      { (theater.amenities || []).length > 0 && (
                        <div className="d-flex flex-wrap gap-1">
                          { theater.amenities.slice(0, 4).map((amenity) => (
                            <span
                              key={ amenity }
                              className="badge fw-normal"
                              style={ {
                                backgroundColor: "var(--fz-surface-alt)",
                                color: "var(--fz-text-secondary)",
                                border: "1px solid var(--fz-border)",
                              } }
                            >
                              { amenity }
                            </span>
                          )) }
                        </div>
                      ) }
                    </div>

                    <div
                      className="pt-3 border-top d-flex align-items-center justify-content-between small fw-semibold"
                      style={ {
                        borderColor: "var(--fz-border)",
                        color: "var(--fz-purple)",
                      } }
                    >
                      <span>View Active Movies &amp; Shows</span>
                      <ArrowRight size={ 15 } aria-hidden="true" />
                    </div>
                  </Link>
                </div>
              )) }
            </div>
          ) }
        </>
      ) }
    </div>
  );
}

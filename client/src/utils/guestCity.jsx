export const GUEST_CITY_KEY = "fz_guest_city";
export const GUEST_CITY_EVENT = "fz:guest-city-change";

export const getGuestCity = () => {
  try {
    return (localStorage.getItem(GUEST_CITY_KEY) || "").trim();
  } catch {
    return "";
  }
};

export const setGuestCity = (cityName) => {
  try {
    const clean = String(cityName || "").trim();
    if (clean) {
      localStorage.setItem(GUEST_CITY_KEY, clean);
    } else {
      localStorage.removeItem(GUEST_CITY_KEY);
    }
    window.dispatchEvent(new CustomEvent(GUEST_CITY_EVENT, { detail: clean }));
  } catch {
    return "";
  }
};

export const clearGuestCity = () => {
  try {
    localStorage.removeItem(GUEST_CITY_KEY);
    window.dispatchEvent(new CustomEvent(GUEST_CITY_EVENT, { detail: "" }));
  } catch {
    return "";
  }
};

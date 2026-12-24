import api from "./api";

const BASE_PATH = "/site-admin/cities";

export async function getCities() {
  const res = await api.get(`${ BASE_PATH }/get-cities`);

  return res.data?.data ?? [];
}


export async function addCities({ state, city }) {
  const payload = {
    state: String(state || "").trim(),
    city: (Array.isArray(city) ? city : [])
      .map((item) => ({
        city: String(typeof item === "string" ? item : item?.city ?? "").trim(),
      }))
      .filter((item) => item.city.length > 0),
  };

  const res = await api.post(`${ BASE_PATH }/add-cities`, payload);
  return res.data;
}


export async function updateCity(stateId, cityId, { state, city }) {
  const payload = {
    state: String(state || "").trim(),
    city: String(city || "").trim(),
  };

  const res = await api.put(
    `${ BASE_PATH }/update-cities/${ encodeURIComponent(stateId) }/${ encodeURIComponent(cityId) }`,
    payload
  );
  return res.data;
}

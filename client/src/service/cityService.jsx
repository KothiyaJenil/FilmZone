import api from "./api";

const BASE_PATH = "/site-admin/cities";

export async function getCities() {
  const res = await api.get(BASE_PATH);
  return res.data?.data ?? res.data ?? [];
}

export async function createCity(payload) {
  const res = await api.post(BASE_PATH, {
    name: payload.name.trim(),
    state: payload.state.trim(),
    status: payload.status === "inactive" ? "inactive" : "active",
  });
  return res.data?.data ?? res.data;
}

export async function updateCity(id, payload) {
  const res = await api.put(`${BASE_PATH}/${encodeURIComponent(id)}`, {
    name: payload.name.trim(),
    state: payload.state.trim(),
    status: payload.status === "inactive" ? "inactive" : "active",
  });
  return res.data?.data ?? res.data;
}

export async function toggleCityStatus(id, status) {
  const res = await api.patch(`${BASE_PATH}/${encodeURIComponent(id)}/status`, {
    status,
  });
  return res.data?.data ?? res.data;
}

export async function deleteCity(id) {
  await api.delete(`${BASE_PATH}/${encodeURIComponent(id)}`);
  return true;
}

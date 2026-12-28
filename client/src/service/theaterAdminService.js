import api from "./api";

const BASE_PATH = "/theater-admin/profile";

export async function getMyTheaterProfile() {
  const res = await api.get(BASE_PATH);
  return res.data?.data?.theater ?? res.data?.data ?? null;
}

export async function updateMyTheaterProfile(payload) {
  const res = await api.put(BASE_PATH, payload);
  return res.data?.data?.theater ?? res.data?.data ?? null;
}

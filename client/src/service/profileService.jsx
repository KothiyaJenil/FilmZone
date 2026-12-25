import api from "./api";

const PROFILE_PATH = "/moviegoer/profile";

export async function getProfile() {
  const res = await api.get(PROFILE_PATH);
  return res.data.data.user ?? [];
}

export async function updateProfile(payload) {
  const body = {
    username: String(payload.username || "").trim() || null,
    phoneNumber: String(payload.phoneNumber || "").trim() || null,
    dateOfBirth: payload.dateOfBirth || null,
    gender: payload.gender || null,
    marriedStatus: payload.marriedStatus || null,
    anniversaryDate:
      payload.marriedStatus === "married"
        ? payload.anniversaryDate || null
        : null,
  };

  const res = await api.post(PROFILE_PATH, body);
  return res.data?.data?.user ?? res.data?.data ?? res.data;
}

export async function updateUserLocation(cityName) {
  const res = await api.post(PROFILE_PATH, {
    location: String(cityName || "").trim(),
  });
  return res.data?.data?.user ?? res.data?.data ?? res.data;
}

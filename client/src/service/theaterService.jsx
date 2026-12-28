import api from "./api";

export async function submitTheaterRegistration(payload) {
  const res = await api.post("/moviegoer/theater/theater-registration", payload);
  console.log(res);

  return res.data?.data ?? res.data;
}

import api from "./api";

const BASE_PATH = "/theater-admin/screens";

export const getScreens = async () => {
  const res = await api.get(`${BASE_PATH}`);
  return res.data;
};

export const getScreenById = async (screenId) => {
  const res = await api.get(`${BASE_PATH}/${encodeURIComponent(screenId)}`);
  return res.data;
};

export const createScreen = async (payload) => {
  const res = await api.post(`${BASE_PATH}`, payload);
  return res.data;
};

export const autoGenerateScreens = async () => {
  const res = await api.post(`${BASE_PATH}/auto-generate`);
  return res.data;
};

export const updateScreen = async (screenId, payload) => {
  const res = await api.put(
    `${BASE_PATH}/${encodeURIComponent(screenId)}`,
    payload
  );
  return res.data;
};

export const deleteScreen = async (screenId) => {
  const res = await api.delete(`${BASE_PATH}/${encodeURIComponent(screenId)}`);
  return res.data;
};

export const saveScreenSeatLayout = async (screenId, seatLayout) => {
  const res = await api.put(
    `${BASE_PATH}/${encodeURIComponent(screenId)}/seat-layout`,
    { seatLayout }
  );
  return res.data;
};

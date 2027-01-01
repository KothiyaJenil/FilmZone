import api from "./api";

const BASE = "/site-admin/master-data";

export const getMasterItems = async (type, params = {}) => {
  const res = await api.get(`${BASE}/${encodeURIComponent(type)}`, { params });
  return res.data;
};

export const createMasterItem = async (type, payload) => {
  const res = await api.post(`${BASE}/${encodeURIComponent(type)}`, payload);
  return res.data;
};

export const updateMasterItem = async (type, id, payload) => {
  const res = await api.put(
    `${BASE}/${encodeURIComponent(type)}/${encodeURIComponent(id)}`,
    payload
  );
  return res.data;
};

export const deleteMasterItem = async (type, id) => {
  const res = await api.delete(
    `${BASE}/${encodeURIComponent(type)}/${encodeURIComponent(id)}`
  );
  return res.data;
};

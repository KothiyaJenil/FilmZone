import api from "./api";

export const getSiteAdminDashboard = async () => {
  const res = await api.get("/site-admin/dashboard");
  return res.data;
};

export const getTheaterAdminDashboard = async () => {
  const res = await api.get("/theater-admin/dashboard");
  return res.data;
};

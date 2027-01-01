import api from "./api";

const MOVIEGOER_BASE_PATH = "/moviegoer/theater/";
const SITE_ADMIN_BASE_PATH = "/site-admin/theaters/";

export async function submitTheaterRegistration(payload) {
  const res = await api.post(`${ MOVIEGOER_BASE_PATH }theater-registration`, payload);
  console.log(res);

  return res.data?.data ?? res.data;
}

export async function getTheaterApprovals({ status = "pending", search = "" } = {}) {
  const res = await api.get(`${ SITE_ADMIN_BASE_PATH }theater-approvals`, {
    params: { status, search: search.trim() || undefined },
  });
  return res.data?.data ?? { theaters: [], pendingCount: 0 };
}

export async function approveTheater(id) {
  const res = await api.patch(`${ SITE_ADMIN_BASE_PATH }theater-approvals/${ encodeURIComponent(id) }/approve`);
  return res.data;
}

export async function rejectTheater(id, rejectionReason) {
  const res = await api.patch(`${ SITE_ADMIN_BASE_PATH }theater-approvals/${ encodeURIComponent(id) }/reject-theater`, {
    rejectionReason: String(rejectionReason || "").trim(),
  });
  return res.data;
}

export async function suspendTheater(id, reason) {
  const res = await api.patch(`${ SITE_ADMIN_BASE_PATH }theater-approvals/${ encodeURIComponent(id) }/suspend-theater`, {
    reason: String(reason || "").trim(),
  });
  return res.data;
}

import api from "./api";

const BASE_PATH = "/theater-admin";

export async function getMyTheaterProfile() {
  const res = await api.get(`${ BASE_PATH }/profile`);
  return res.data?.data?.theater ?? res.data?.data ?? null;
}

export async function updateMyTheaterProfile(payload) {
  const res = await api.put(`${ BASE_PATH }/profile`, payload);
  return res.data?.data?.theater ?? res.data?.data ?? null;
}

// Theater Admin — Movies
export const getTheaterMovies = async (params = {}) => {
  const res = await api.get(`${ BASE_PATH }/movies`, { params });
  return res.data;
};

export const addMovieToTheater = async (movieId) => {
  const res = await api.post(`${ BASE_PATH }/movies`, { movieId });
  return res.data;
};

export const removeMovieFromTheater = async (movieId) => {
  const res = await api.delete(
    `${ BASE_PATH }/movies/${ encodeURIComponent(movieId) }`
  );
  return res.data;
};

// Theater Admin — Weekly Shows
export const getTheaterShows = async (week = "current") => {
  const res = await api.get(`${ BASE_PATH }/shows`, { params: { week } });
  return res.data;
};

export const createTheaterShow = async (payload) => {
  const res = await api.post(`${ BASE_PATH }/shows`, payload);
  return res.data;
};

export const deleteTheaterShow = async (showId) => {
  const res = await api.delete(
    `${ BASE_PATH }/shows/${ encodeURIComponent(showId) }`
  );
  return res.data;
};

// Public Moviegoer — Theaters
export const getPublicTheaters = async (params) => {
  const res = await api.get("/moviegoer/theaters", params ? { params } : undefined);
  return res.data;
};

export const getPublicTheaterDetails = async (theaterId, date) => {
  const res = await api.get(
    `/moviegoer/theaters/${ encodeURIComponent(theaterId) }`,
    { params: date ? { date } : undefined }
  );
  return res.data;
};

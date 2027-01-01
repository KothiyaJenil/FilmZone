import api from "./api";

const BASE_PATH = "/site-admin/movies";

export const getMovies = async (params = {}) => {
  const res = await api.get(`${ BASE_PATH }`, { params });
  return res.data;
};

export const getPublicMovies = async (params = {}) => {
  const res = await api.get("/moviegoer/movies", { params });
  return res.data;
};

export const getHomeMovies = async () => {
  const res = await api.get("/moviegoer/movies/home");
  return res.data;
};

export const getMovieById = async (movieId) => {
  const res = await api.get(`${ BASE_PATH }/${ encodeURIComponent(movieId) }`);
  return res.data;
};

export const createMovie = async (payload) => {
  const res = await api.post(`${ BASE_PATH }`, payload);
  return res.data;
};

export const updateMovie = async (movieId, payload) => {
  const res = await api.put(
    `${ BASE_PATH }/${ encodeURIComponent(movieId) }`,
    payload
  );
  return res.data;
};

export const deleteMovie = async (movieId) => {
  const res = await api.delete(`${ BASE_PATH }/${ encodeURIComponent(movieId) }`);
  return res.data;
};

export const getPublicMovieDetails = async (slug, params = {}) => {
  const res = await api.get(
    `/moviegoer/movies/${ encodeURIComponent(slug) }`,
    { params }
  );
  return res.data;
};

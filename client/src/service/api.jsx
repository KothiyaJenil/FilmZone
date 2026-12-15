import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URI,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("filmZone_token");
  if (token) {
    config.headers.authorization = `Bearer ${ token }`;
  }
  return config;
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('filmZone_token');
    }
    return Promise.reject(err);
  }
);

export default api;

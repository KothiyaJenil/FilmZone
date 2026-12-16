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
  if (token && token !== "undefined" && token !== "null") {
    config.headers.Authorization = `Bearer ${ token }`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    // if (status === 401 && error.config?.url !== "/auth/google") {
    //   localStorage.removeItem("filmZone_token");
    // }

    console.error("API Error:", {
      url: error.config?.url,
      status,
      message: error.response?.data?.message || error.message,
    });

    return Promise.reject(error);
  }
);

export default api;

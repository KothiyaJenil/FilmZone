import { create } from 'zustand';
import { googleLogout } from '@react-oauth/google';

import api from '../service/api';

const TOKEN_KEY = "filmZone_token";

export const ROLE_HOME = {
  MOVIEGOER: "/",
  THEATER_ADMIN: "/theater-admin/dashboard",
  SITE_ADMIN: "/site-admin/dashboard",
};


const useAuthStore = create((set) => ({
  user: null,
  loading: true,

  checkAuth: async () => {
    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) {
      set({ user: null, loading: false });
      return;
    }
    try {
      const { data } = await api.get("/auth/me");
      const { user } = data.data;

      set({ user, loading: false })
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
      }
      set({ user: null, loading: false });
    }
  },

  loginWithGoogle: async (credential) => {
    try {
      const { data } = await api.post("/auth/google", { credential });
      const { user, token } = data.data;
      localStorage.setItem(TOKEN_KEY, token);

      set({ user: user, loading: false });
      return user;
    } catch (error) {
      set({ loading: false })
      throw error;
    }
  },

  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.log(error.message);
    }
    finally {
      googleLogout();
      localStorage.removeItem(TOKEN_KEY);
      set({ user: null });
    }
  }
}))



export default useAuthStore;

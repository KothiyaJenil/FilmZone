import { create } from 'zustand';
import { googleLogout } from '@react-oauth/google';

import api from '../service/api';

const TOKEN_KEY = "filmZone_token";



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
      console.log(data);

      set({ user: data.user, loading: false })
    } catch (error) {
      console.log(error.message);
      set({ user: null, loading: false });
    }
  },

  loginWithGoogle: async (credential, role) => {
    try {
      const { data } = await api.post("/auth/google", { credential, role });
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
    googleLogout();
    localStorage.removeItem(TOKEN_KEY);
    set({ user: null });
  }
}))



export default useAuthStore;

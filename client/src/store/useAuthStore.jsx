import { create } from "zustand";
import { googleLogout } from "@react-oauth/google";

import api from "../service/api";
import { updateUserLocation } from "../service/profileService";
import { clearGuestCity, getGuestCity } from "../utils/guestCity";

export const ROLE_HOME = {
  MOVIEGOER: "/",
  THEATER_ADMIN: "/theater-admin/dashboard",
  SITE_ADMIN: "/site-admin/dashboard",
};

const useAuthStore = create((set) => ({
  user: null,
  loading: true,

  checkAuth: async () => {
    try {
      const { data } = await api.get("/auth/me");
      const { user } = data.data;
      set({ user, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },

  loginWithGoogle: async (credential) => {
    try {
      const { data } = await api.post("/auth/google", { credential });
      let { user } = data.data;

      const guestCity = getGuestCity();
      const dbCity = String(
        user?.moviegoerProfile?.location || user?.location || ""
      ).trim();

      // If user has NO city in DB yet, save the guest city they picked before login
      if (!dbCity && guestCity && user?.role === "MOVIEGOER") {
        try {
          const updatedUser = await updateUserLocation(guestCity);
          user = updatedUser?.id || updatedUser?._id
            ? updatedUser
            : {
              ...user,
              location: guestCity,
              moviegoerProfile: {
                ...(user?.moviegoerProfile || {}),
                location: guestCity,
              },
            };
        } catch {
          // Don't block login if saving guest city fails
        }
      }

      // Always clear guest localStorage city after login
      clearGuestCity();

      set({ user, loading: false });
      return user;
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // ignore logout error and clear client state anyway
    } finally {
      googleLogout();
      set({ user: null });
    }
  },

  setUser: (user) => set({ user }),
}));

export default useAuthStore;

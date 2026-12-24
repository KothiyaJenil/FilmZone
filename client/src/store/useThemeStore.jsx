import { create } from "zustand";
import { persist } from "zustand/middleware";

const THEME_STORAGE_KEY = "fz_theme";

function applyThemeToDocument(theme) {
  if (typeof document === "undefined") return;
  const resolved = theme === "dark" ? "dark" : "light";
  const root = document.documentElement;
  root.setAttribute("data-theme", resolved);
  root.setAttribute("data-bs-theme", resolved);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, resolved);
  } catch {
    // Ignore storage errors (e.g., private browsing quota)
  }
}

function getInitialTheme() {
  if (typeof window === "undefined") return "light";
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // Ignore storage errors
  }
  return "light";
}

export const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: getInitialTheme(),

      setTheme: (nextTheme) => {
        const resolved = nextTheme === "dark" ? "dark" : "light";
        applyThemeToDocument(resolved);
        set({ theme: resolved });
      },

      toggleTheme: () => {
        const nextTheme = get().theme === "dark" ? "light" : "dark";
        applyThemeToDocument(nextTheme);
        set({ theme: nextTheme });
      },

      initTheme: () => {
        const current = get().theme === "dark" ? "dark" : "light";
        applyThemeToDocument(current);
      },
    }),
    {
      name: "fz_theme_store",
      partialize: (state) => ({ theme: state.theme }),
      onRehydrateStorage: () => (state) => {
        applyThemeToDocument(state?.theme || getInitialTheme());
      },
    }
  )
);

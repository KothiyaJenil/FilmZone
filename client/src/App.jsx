import { RouterProvider } from "react-router";
import { useEffect } from "react";

import useAuthStore from "./store/useAuthStore";
import { appRouter } from "./router/appRouter";
import { ToastContainer } from "react-toastify";
import { useThemeStore } from "./store/useThemeStore";

export default function App() {

  const checkAuth = useAuthStore((state) => state.checkAuth);
  const initTheme = useThemeStore((state) => state.initTheme);
  const theme = useThemeStore((state) => state.theme);

  useEffect(() => {
    checkAuth();
    initTheme();
  }, [checkAuth, initTheme]);


  return (
    <>
      <RouterProvider router={ appRouter } />
      <ToastContainer
        position="top-right"
        autoClose={ 3500 }
        hideProgressBar={ false }
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        limit={ 3 }
        theme={ theme === "dark" ? "dark" : "light" }
      />

    </>
  )

}

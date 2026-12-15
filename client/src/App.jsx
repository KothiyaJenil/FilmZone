import { RouterProvider } from "react-router";
import { useEffect } from "react";

import useAuthStore from "./store/useAuthStore";
import { appRouter } from "./router/appRouter";

export default function App() {

  const checkAuth = useAuthStore((state) => state.checkAuth);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return <RouterProvider router={ appRouter } />
}

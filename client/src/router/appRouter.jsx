import { createBrowserRouter, Navigate } from "react-router";
import { MainLayout } from "../layout/MainLayout";
import LoginPage from "../pages/LoginPage";
import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";


export const appRouter = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      {
        path: "/",
        element: <h1>Home</h1>
      },
      {
        element: <GuestRoute />,
        children: [
          {
            path: "/login",
            element: <LoginPage />,
          },
        ],
      },
    ]
  },
  {
    path: "/theater-admin",
    element: <ProtectedRoute allowedRoles={ ["THEATER_ADMIN"] } />,
    children: [
      {
        path: "dashboard",
        element: <h1>Theater Admin</h1>
      }
    ]
  },
  {
    path: "/site-admin",
    element: <ProtectedRoute allowedRoles={ ["SITE_ADMIN"] } />,
    children: [
      {
        path: "dashboard",
        element: <h1>site Admin</h1>
      }
    ]
  },
  { path: '*', element: <Navigate to="/" /> }

])

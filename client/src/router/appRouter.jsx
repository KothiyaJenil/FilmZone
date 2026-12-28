import { createBrowserRouter, Navigate } from "react-router";


import GuestRoute from "./GuestRoute";
import ProtectedRoute from "./ProtectedRoute";
import LoginPage from "../common/pages/LoginPage";
import { Logout } from "../common/components/Logout";
import { NotFound } from "../common/components/NotFound";
import { TempProfile } from "../common/TempProfile";
import { MoviegoerLayout } from "../role/moviegoer/layout/MoviegoerLayout";
import SiteAdminLayout from "../role/siteAdmin/layout/SiteAdminLayout";
import CitiesPage from "../role/siteAdmin/pages/CitiesPage";
import MoviesPage from "../role/moviegoer/pages/MoviePage";
import ProfilePage from "../role/moviegoer/pages/ProfilePage";
import { MoviegoerHomePage } from "../role/moviegoer/pages/MoviegoerHomePage";
import TheaterLayout from "../role/theaterAdmin/layout/TheaterLayout";
import TheaterRegistrationPage from "../role/moviegoer/pages/TheaterRegistrationPage";
import TheaterApprovalsPage from "../role/siteAdmin/pages/TheaterApprovalsPage";
import TheaterProfilePage from "../role/siteAdmin/pages/TheaterProfilePage";



export const appRouter = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [{ path: "/login", element: <LoginPage /> }],
  },

  {
    element: <ProtectedRoute />,
    children: [{ path: "/logout", element: <Logout /> }],
  },

  {
    element: <ProtectedRoute allowGuest allowedRoles={ ["MOVIEGOER"] } />,
    children: [
      {
        element: <MoviegoerLayout />,
        children: [
          { path: "/", element: <MoviegoerHomePage /> },
          { path: "/movies", element: <MoviesPage /> },
          { path: "/movies/:id", element: <h1>movies:id</h1> },
          { path: "/theaters", element: <h1>theaters</h1> },
          { path: "/theaters/:id", element: <h1>theaters:id</h1> },
        ],
      },
    ],
  },

  {
    element: <ProtectedRoute allowedRoles={ ["MOVIEGOER"] } />,
    children: [
      {
        element: <MoviegoerLayout />,
        children: [
          { path: "/profile", element: <ProfilePage /> },
          { path: "/my-bookings", element: <TempProfile /> },
          { path: "/checkout", element: <h1>Checkout</h1> },
          { path: "/register-theater", element: <TheaterRegistrationPage /> },
        ],
      },
    ],
  },


  {
    path: "/theater-admin",
    element: <ProtectedRoute allowedRoles={ ["THEATER_ADMIN"] } />,
    children: [
      {
        element: <TheaterLayout />,
        children: [
          { path: "dashboard", element: <TempProfile /> },
          { path: "profile", element: <TheaterProfilePage /> },
        ],
      }
    ]
  },

  {
    path: "/site-admin",
    element: <ProtectedRoute allowedRoles={ ["SITE_ADMIN"] } />,
    children: [{
      element: <SiteAdminLayout />,
      children: [
        { path: "dashboard", element: <TempProfile /> },
        {
          path: "master-data",
          element: <Navigate to="/site-admin/master-data/cities" replace />,
        },
        {
          path: "master-data/cities",
          element: <CitiesPage />,
        },
        {
          path: "approvals",
          element: <TheaterApprovalsPage />,
        },
      ],
    }]
  },

  { path: '*', element: <NotFound /> },
  { path: '*', element: <Navigate to="/404" replace /> }

])

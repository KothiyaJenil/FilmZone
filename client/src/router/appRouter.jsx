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
import TheaterLayout from "../role/theaterAdmin/layout/TheaterLayout";
import TheaterRegistrationPage from "../role/moviegoer/pages/TheaterRegistrationPage";
import TheaterApprovalsPage from "../role/siteAdmin/pages/TheaterApprovalsPage";
import TheaterProfilePage from "../role/siteAdmin/pages/TheaterProfilePage";
import ScreensPage from "../role/theaterAdmin/pages/ScreensPage";
import SeatLayoutDesignerPage from "../role/theaterAdmin/pages/SeatLayoutDesignerPage";
import MovieFormPage from "../role/siteAdmin/pages/MovieFormPage";
import SiteMoviesPage from "../role/siteAdmin/pages/SiteMoviesPage";
import HomePage from "../role/moviegoer/pages/HomePage";
import TheaterMoviesPage from "../role/theaterAdmin/pages/TheaterMoviesPage";
import TheaterShowsPage from "../role/theaterAdmin/pages/TheaterShowsPage";
import TheaterDetailPage from "../role/moviegoer/pages/TheaterDetailPage";
import MoviegoerTheatersPage from "../role/moviegoer/pages/MoviegoerTheatersPage";
import AboutPage from "../role/moviegoer/pages/AboutPage";
import TheaterAdminDashboardPage from "../role/theaterAdmin/pages/TheaterAdminDashboardPage";
import SiteAdminDashboardPage from "../role/siteAdmin/pages/SiteAdminDashboardPage";
import LanguagesPage from "../role/siteAdmin/pages/LanguagesPage";
import GenresPage from "../role/siteAdmin/pages/GenresPage";
import FormatsPage from "../role/siteAdmin/pages/FormatsPage";
import MovieDetailsPage from "../role/moviegoer/pages/MovieDetailsPage";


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
          { path: "/", element: <HomePage /> },
          { path: "/movies", element: <MoviesPage /> },
          {path: "movies/:slug",element: <MovieDetailsPage />,},
          { path: "/theatres", element: <MoviegoerTheatersPage /> },
          { path: "theaters/:theaterId", element: <TheaterDetailPage /> },
          { path: "/about", element: <AboutPage /> },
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
          { path: "dashboard", element: <TheaterAdminDashboardPage /> },
          { path: "profile", element: <TheaterProfilePage /> },
          { path: "screens", element: <ScreensPage /> },
          {
            path: "screens/:screenId/layout",
            element: <SeatLayoutDesignerPage />,
          },
          { path: "movies", element: <TheaterMoviesPage /> },
          { path: "shows", element: <TheaterShowsPage /> },
        ],
      },
    ],
  },

  {
    path: "/site-admin",
    element: <ProtectedRoute allowedRoles={ ["SITE_ADMIN"] } />,
    children: [
      {
        element: <SiteAdminLayout />,
        children: [
          { path: "dashboard", element: <SiteAdminDashboardPage /> },
          {
            path: "movies",
            element: <SiteMoviesPage />,
          },
          {
            path: "movies/add",
            element: <MovieFormPage />,
          },
          {
            path: "movies/edit/:movieId",
            element: <MovieFormPage />,
          },
          {
            path: "master-data",
            element: <Navigate to="/site-admin/master-data/cities" replace />,
          },
          {
            path: "master-data/cities",
            element: <CitiesPage />,
          },
          { path: "master-data/languages", element: <LanguagesPage /> },
          { path: "master-data/genres", element: <GenresPage /> },
          { path: "master-data/formats", element: <FormatsPage /> },
          {
            path: "management",
            element: <TheaterApprovalsPage />,
          },
        ],
      },
    ],
  },

  { path: "*", element: <NotFound /> },
]);

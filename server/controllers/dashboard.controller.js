import State from "../models/city.model.js";
import Movie from "../models/movie.model.js";
import Screen from "../models/screen.model.js";
import Show from "../models/show.model.js";
import Theater from "../models/theatre.model.js";
import TheaterMovie from "../models/theaterMovie.model.js";
import User from "../models/user.model.js";
import { ApiError, ApiResponse } from "../utils/ApiResponse.js";
import AsyncHandler from "../utils/AsyncHandler.js";

const formatDateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const getCurrentWeekRange = () => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const day = now.getDay(); // 0=Sun, 1=Mon ... 5=Fri, 6=Sat
  const diffToMon = day === 0 ? -6 : 1 - day;

  const start = new Date(now);
  start.setDate(now.getDate() + diffToMon);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  return {
    today: formatDateKey(now),
    weekStart: formatDateKey(start),
    weekEnd: formatDateKey(end),
    canScheduleNextWeek: day === 5 || day === 6,
  };
};

// GET /api/site-admin/dashboard
export const getSiteAdminDashboard = AsyncHandler(async (_req, res) => {
  const [
    totalUsers,
    moviegoers,
    theaterAdmins,
    siteAdmins,
    pendingTheatersCount,
    approvedTheatersCount,
    rejectedTheatersCount,
    suspendedTheatersCount,
    totalMovies,
    nowShowingMovies,
    upcomingMovies,
    stateDocs,
    pendingApprovals,
    recentMovies,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "MOVIEGOER" }),
    User.countDocuments({ role: "THEATER_ADMIN" }),
    User.countDocuments({ role: "SITE_ADMIN" }),
    Theater.countDocuments({ status: "pending" }),
    Theater.countDocuments({ status: "approved" }),
    Theater.countDocuments({ status: "rejected" }),
    Theater.countDocuments({ status: "suspended" }),
    Movie.countDocuments({ status: { $ne: "archived" } }),
    Movie.countDocuments({ status: "now-showing" }),
    Movie.countDocuments({ status: "upcoming" }),
    State.find().select("cities._id").lean(),
    Theater.find({ status: "pending" })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("theatreName city state totalScreens contactName contactEmail createdAt")
      .lean(),
    Movie.find({ status: { $ne: "archived" } })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("title posterUrl durationMinutes certification status releaseDate")
      .lean(),
  ]);

  const totalStates = stateDocs.length;
  const totalCities = stateDocs.reduce(
    (sum, st) => sum + (Array.isArray(st.cities) ? st.cities.length : 0),
    0
  );

  return res.status(200).json(
    new ApiResponse(200, "Site admin dashboard fetched successfully.", {
      stats: {
        users: {
          total: totalUsers,
          moviegoers,
          theaterAdmins,
          siteAdmins,
        },
        theaters: {
          total:
            pendingTheatersCount +
            approvedTheatersCount +
            rejectedTheatersCount +
            suspendedTheatersCount,
          pending: pendingTheatersCount,
          approved: approvedTheatersCount,
          rejected: rejectedTheatersCount,
          suspended: suspendedTheatersCount,
        },
        movies: {
          total: totalMovies,
          nowShowing: nowShowingMovies,
          upcoming: upcomingMovies,
        },
        locations: {
          states: totalStates,
          cities: totalCities,
        },
      },
      pendingApprovals,
      recentMovies,
    })
  );
});

// GET /api/theater-admin/dashboard
export const getTheaterAdminDashboard = AsyncHandler(async (req, res) => {
  const theater = await Theater.findOne({ owner: req.user._id }).lean();
  if (!theater) {
    throw new ApiError(404, "No theater found for your account.");
  }

  const { today, weekStart, weekEnd, canScheduleNextWeek } =
    getCurrentWeekRange();

  const [screens, addedMoviesCount, weekShowsCount, todayShows] =
    await Promise.all([
      Screen.find({ theater: theater._id })
        .sort({ screenNumber: 1 })
        .select("screenNumber name totalSeats status formats soundSystem")
        .lean(),
      TheaterMovie.countDocuments({ theater: theater._id, isActive: true }),
      Show.countDocuments({
        theater: theater._id,
        status: "active",
        showDate: { $gte: weekStart, $lte: weekEnd },
      }),
      Show.find({
        theater: theater._id,
        status: "active",
        showDate: today,
      })
        .populate("movie", "title posterUrl durationMinutes")
        .populate("screen", "name screenNumber")
        .sort({ startMinutes: 1 })
        .lean(),
    ]);

  const totalBookableSeats = screens.reduce(
    (sum, s) => sum + Number(s.totalSeats || 0),
    0
  );
  const screensWithLayout = screens.filter((s) => Number(s.totalSeats) > 0).length;

  return res.status(200).json(
    new ApiResponse(200, "Theater admin dashboard fetched successfully.", {
      theater: {
        _id: theater._id,
        theatreName: theater.theatreName,
        brandName: theater.brandName,
        city: theater.city,
        state: theater.state,
        totalScreens: theater.totalScreens,
        status: theater.status,
      },
      stats: {
        configuredScreens: screens.length,
        registeredScreens: theater.totalScreens || 0,
        screensWithLayout,
        totalBookableSeats,
        addedMoviesCount,
        weekShowsCount,
        todayShowsCount: todayShows.length,
        canScheduleNextWeek,
        today,
        weekStart,
        weekEnd,
      },
      screens,
      todayShows,
    })
  );
});

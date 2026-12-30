import mongoose from "mongoose";
import Movie from "../models/movie.model.js";
import Screen from "../models/screen.model.js";
import Show from "../models/show.model.js";
import Theater from "../models/theatre.model.js";
import TheaterMovie from "../models/theaterMovie.model.js";
import { ApiResponse, ApiError } from "../utils/ApiResponse.js";

const CLEANING_BUFFER_MINUTES = 15;

const assertValidObjectId = (id, label = "ID") => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${ label }.`);
  }
};

const getOwnedTheater = async (userId) => {
  const theater = await Theater.findOne({ owner: userId });
  if (!theater) {
    throw new ApiError(404, "No theater found for your account.");
  }
  return theater;
};

// Format local Date -> "YYYY-MM-DD" without UTC timezone shifts
const formatDateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${ y }-${ m }-${ d }`;
};

const getWeekWindow = (weekOffset = 0) => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const dayOfWeek = now.getDay(); // 0=Sun, 1=Mon ... 5=Fri, 6=Sat
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const start = new Date(now);
  start.setDate(now.getDate() + diffToMonday + weekOffset * 7);

  const days = [];
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    days.push({
      date: formatDateKey(d),
      dayName: d.toLocaleDateString("en-IN", { weekday: "short" }),
      label: d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      }),
    });
  }

  return {
    startDate: days[0].date,
    endDate: days[6].date,
    days,
    today: formatDateKey(now),
    todayDayNumber: dayOfWeek,
    // Next week allowed ONLY on Friday (5) or Saturday (6)
    canScheduleNextWeek: dayOfWeek === 5 || dayOfWeek === 6,
  };
};

const parseTimeToMinutes = (hhmm) => {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(hhmm || "").trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
};

const formatMinutesToTime = (totalMinutes) => {
  const wrapped = ((totalMinutes % 1440) + 1440) % 1440;
  const h = String(Math.floor(wrapped / 60)).padStart(2, "0");
  const m = String(wrapped % 60).padStart(2, "0");
  return `${ h }:${ m }`;
};

// ============================================================================
// THEATER ADMIN — MOVIES FOR THEATER
// ============================================================================

// GET /api/theater-admin/movies
export const getAvailableMoviesForTheater = async (req, res, next) => {
  try {
    const theater = await getOwnedTheater(req.user._id);
    const { search = "", filter = "all" } = req.query;

    const links = await TheaterMovie.find({
      theater: theater._id,
      isActive: true,
    })
      .select("movie -_id")
      .lean();

    const addedIds = new Set(links.map((l) => String(l.movie)));

    const movieQuery = { status: { $ne: "archived" } };
    if (filter === "added") {
      movieQuery._id = { $in: [...addedIds] };
    }
    if (search && String(search).trim()) {
      const q = String(search).trim();
      movieQuery.$or = [
        { title: { $regex: q, $options: "i" } },
        { originalLanguage: { $regex: q, $options: "i" } },
        { director: { $regex: q, $options: "i" } },
      ];
    }

    const movies = await Movie.find(movieQuery)
      .sort({ releaseDate: -1 })
      .select(
        "title slug posterUrl durationMinutes releaseDate certification originalLanguage languages genres formats rating status"
      )
      .lean();

    const result = movies.map((movie) => ({
      ...movie,
      isAddedToTheater: addedIds.has(String(movie._id)),
    }));

    return res.status(200).json(
      new ApiResponse(200, "Movies fetched successfully.", {
        theater: {
          _id: theater._id,
          theatreName: theater.theatreName,
        },
        addedCount: addedIds.size,
        movies: result,
      })
    );
  } catch (error) {
    next(error);
  }
};

// POST /api/theater-admin/movies
export const addMovieToTheater = async (req, res, next) => {
  try {
    const theater = await getOwnedTheater(req.user._id);
    const { movieId } = req.body;
    assertValidObjectId(movieId, "movie ID");

    const movie = await Movie.findOne({
      _id: movieId,
      status: { $ne: "archived" },
    });
    if (!movie) {
      throw new ApiError(404, "Movie not found or archived.");
    }

    await TheaterMovie.findOneAndUpdate(
      { theater: theater._id, movie: movie._id },
      {
        $set: {
          isActive: true,
          addedBy: req.user._id,
        },
      },
      { upsert: true, new: true }
    );

    return res.status(201).json(
      new ApiResponse(201, `"${ movie.title }" added for your theater shows.`, {
        movieId: movie._id,
      })
    );
  } catch (error) {
    next(error);
  }
};

// DELETE /api/theater-admin/movies/:movieId
export const removeMovieFromTheater = async (req, res, next) => {
  try {
    const theater = await getOwnedTheater(req.user._id);
    const { movieId } = req.params;
    assertValidObjectId(movieId, "movie ID");

    const today = formatDateKey(new Date());
    const activeShow = await Show.findOne({
      theater: theater._id,
      movie: movieId,
      status: "active",
      showDate: { $gte: today },
    });

    if (activeShow) {
      throw new ApiError(
        409,
        "Cannot remove this movie while it has upcoming active shows."
      );
    }

    await TheaterMovie.findOneAndDelete({
      theater: theater._id,
      movie: movieId,
    });

    return res
      .status(200)
      .json(new ApiResponse(200, "Movie removed from your theater.", { movieId }));
  } catch (error) {
    next(error);
  }
};

// ============================================================================
// THEATER ADMIN — WEEKLY SHOW SCHEDULER (MON–SUN)
// ============================================================================

// GET /api/theater-admin/shows?week=current|next
export const getTheaterShows = async (req, res, next) => {
  try {
    const theater = await getOwnedTheater(req.user._id);
    const weekParam = req.query.week === "next" ? "next" : "current";
    const weekOffset = weekParam === "next" ? 1 : 0;

    const currentWeek = getWeekWindow(0);
    const activeWeek = getWeekWindow(weekOffset);

    const [shows, theaterMovieLinks, screens] = await Promise.all([
      Show.find({
        theater: theater._id,
        showDate: { $gte: activeWeek.startDate, $lte: activeWeek.endDate },
      })
        .populate("movie", "title posterUrl durationMinutes languages formats")
        .populate("screen", "name screenNumber totalSeats formats")
        .sort({ showDate: 1, startMinutes: 1 })
        .lean(),
      TheaterMovie.find({ theater: theater._id, isActive: true })
        .populate(
          "movie",
          "title posterUrl durationMinutes languages formats originalLanguage"
        )
        .lean(),
      Screen.find({ theater: theater._id, status: "active" })
        .select("name screenNumber totalSeats formats seatLayout.categories")
        .sort({ screenNumber: 1 })
        .lean(),
    ]);

    const addedMovies = theaterMovieLinks
      .map((l) => l.movie)
      .filter(Boolean);

    return res.status(200).json(
      new ApiResponse(200, "Theater shows fetched successfully.", {
        week: weekParam,
        window: activeWeek,
        canScheduleNextWeek: currentWeek.canScheduleNextWeek,
        shows,
        addedMovies,
        screens,
      })
    );
  } catch (error) {
    next(error);
  }
};

// POST /api/theater-admin/shows
export const createTheaterShow = async (req, res, next) => {
  try {
    const theater = await getOwnedTheater(req.user._id);
    const {
      movieId,
      screenId,
      showDate,
      startTime,
      language,
      format,
      priceOverrides,
    } = req.body;

    assertValidObjectId(movieId, "movie ID");
    assertValidObjectId(screenId, "screen ID");

    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(showDate || ""))) {
      throw new ApiError(400, "showDate must be in YYYY-MM-DD format.");
    }

    const startMinutes = parseTimeToMinutes(startTime);
    if (startMinutes === null) {
      throw new ApiError(400, "startTime must be a valid HH:mm (24h) time.");
    }

    // Enforce Mon–Sun week boundaries + Fri/Sat rule for next week
    const currentWeek = getWeekWindow(0);
    const nextWeek = getWeekWindow(1);

    const isInCurrentWeek =
      showDate >= currentWeek.startDate && showDate <= currentWeek.endDate;
    const isInNextWeek =
      showDate >= nextWeek.startDate && showDate <= nextWeek.endDate;

    if (!isInCurrentWeek && !isInNextWeek) {
      throw new ApiError(
        400,
        "Shows can only be scheduled for the current week (Mon–Sun) or next week (Mon–Sun)."
      );
    }

    if (showDate < currentWeek.today) {
      throw new ApiError(400, "Cannot schedule a show on a past date.");
    }

    if (isInNextWeek && !currentWeek.canScheduleNextWeek) {
      throw new ApiError(
        403,
        "Next week's shows (Mon–Sun) can only be added on Friday or Saturday."
      );
    }

    // Verify movie was added to this theater
    const linked = await TheaterMovie.findOne({
      theater: theater._id,
      movie: movieId,
      isActive: true,
    });
    if (!linked) {
      throw new ApiError(
        400,
        "Please add this movie to your theater first before creating a show."
      );
    }

    const [movie, screen] = await Promise.all([
      Movie.findById(movieId),
      Screen.findOne({ _id: screenId, theater: theater._id }),
    ]);

    if (!movie) throw new ApiError(404, "Movie not found.");
    if (!screen) throw new ApiError(404, "Screen not found in your theater.");

    const endMinutes =
      startMinutes + Number(movie.durationMinutes || 120) + CLEANING_BUFFER_MINUTES;
    const endTime = formatMinutesToTime(endMinutes);

    // Check screen time overlap on the same date
    const clash = await Show.findOne({
      screen: screen._id,
      showDate,
      status: "active",
      startMinutes: { $lt: endMinutes },
      endMinutes: { $gt: startMinutes },
    }).populate("movie", "title");

    if (clash) {
      throw new ApiError(
        409,
        `Time clash on ${ screen.name }: "${ clash.movie?.title || "Another movie" }" runs ${ clash.startTime }–${ clash.endTime }.`
      );
    }

    const show = await Show.create({
      theater: theater._id,
      screen: screen._id,
      movie: movie._id,
      showDate,
      startTime,
      endTime,
      startMinutes,
      endMinutes,
      language: String(language || movie.originalLanguage).trim(),
      format: String(format || movie.formats?.[0] || "2D").trim(),
      priceOverrides: {
        standard:
          priceOverrides?.standard !== "" && priceOverrides?.standard != null
            ? Number(priceOverrides.standard)
            : null,
        premium:
          priceOverrides?.premium !== "" && priceOverrides?.premium != null
            ? Number(priceOverrides.premium)
            : null,
        recliner:
          priceOverrides?.recliner !== "" && priceOverrides?.recliner != null
            ? Number(priceOverrides.recliner)
            : null,
        wheelchair:
          priceOverrides?.wheelchair !== "" &&
            priceOverrides?.wheelchair != null
            ? Number(priceOverrides.wheelchair)
            : null,
      },
      status: "active",
    });

    const populated = await Show.findById(show._id)
      .populate("movie", "title posterUrl durationMinutes languages formats")
      .populate("screen", "name screenNumber totalSeats formats")
      .lean();

    return res
      .status(201)
      .json(new ApiResponse(201, "Show created successfully.", { show: populated }));
  } catch (error) {
    next(error);
  }
};

// DELETE /api/theater-admin/shows/:showId
export const deleteTheaterShow = async (req, res, next) => {
  try {
    const theater = await getOwnedTheater(req.user._id);
    const { showId } = req.params;
    assertValidObjectId(showId, "show ID");

    const deleted = await Show.findOneAndDelete({
      _id: showId,
      theater: theater._id,
    });

    if (!deleted) {
      throw new ApiError(404, "Show not found.");
    }

    return res
      .status(200)
      .json(new ApiResponse(200, "Show deleted successfully.", deleted));
  } catch (error) {
    next(error);
  }
};

// ============================================================================
// PUBLIC MOVIEGOER — THEATER & ACTIVE SHOWS
// ============================================================================

// GET /api/moviegoer/theaters (requires verifyJWT)
export const getPublicTheaters = async (req, res, next) => {
  try {
    const city = req.user
      ? String(req.user?.moviegoerProfile?.location || "").trim()
      : String(req.query.city || "").trim();

    if (!city) {
      return res
        .status(200)
        .json(new ApiResponse(200, "Please select a city first.", { city: "", theaters: [] }));
    }

    const escapedCity = city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const theaters = await Theater.find({
      status: "approved",
      city: { $regex: `^${ escapedCity }$`, $options: "i" },
    })
      .sort({ theatreName: 1 })
      .select("theatreName brandName city state address pincode totalScreens amenities")
      .lean();

    return res.status(200).json(
      new ApiResponse(200, "Theaters fetched successfully.", {
        city,
        theaters,
      })
    );
  } catch (error) {
    next(error);
  }
};

// GET /api/moviegoer/theaters/:theaterId?date=YYYY-MM-DD
export const getPublicTheaterDetails = async (req, res, next) => {
  try {
    const { theaterId } = req.params;
    assertValidObjectId(theaterId, "theater ID");

    const theater = await Theater.findOne({
      _id: theaterId,
      status: "approved",
    })
      .select(
        "theatreName brandName description city state address pincode totalScreens amenities"
      )
      .lean();

    if (!theater) {
      throw new ApiError(404, "Theater not found.");
    }

    const currentWeek = getWeekWindow(0);
    const nextWeek = getWeekWindow(1);
    const today = currentWeek.today;

    const selectedDate =
      req.query.date && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
        ? req.query.date
        : today;

    // Fetch active dates from today onward so moviegoer sees available tabs
    const allUpcomingDates = await Show.distinct("showDate", {
      theater: theater._id,
      status: "active",
      showDate: { $gte: today, $lte: nextWeek.endDate },
    });

    const shows = await Show.find({
      theater: theater._id,
      status: "active",
      showDate: selectedDate,
    })
      .populate(
        "movie",
        "title slug posterUrl durationMinutes certification originalLanguage genres formats rating"
      )
      .populate("screen", "name screenNumber totalSeats")
      .sort({ startMinutes: 1 })
      .lean();

    // Group active shows by movie
    const movieMap = new Map();
    for (const show of shows) {
      if (!show.movie) continue;
      const mId = String(show.movie._id);
      if (!movieMap.has(mId)) {
        movieMap.set(mId, {
          movie: show.movie,
          shows: [],
        });
      }
      movieMap.get(mId).shows.push({
        _id: show._id,
        startTime: show.startTime,
        endTime: show.endTime,
        language: show.language,
        format: show.format,
        screen: show.screen,
      });
    }

    return res.status(200).json(
      new ApiResponse(200, "Theater details fetched successfully.", {
        theater,
        selectedDate,
        availableDates: allUpcomingDates.sort(),
        activeMovies: Array.from(movieMap.values()),
      })
    );
  } catch (error) {
    next(error);
  }
};

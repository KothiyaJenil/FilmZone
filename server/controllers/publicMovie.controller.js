import Movie from "../models/movie.model.js";
import { ApiResponse, ApiError } from "../utils/ApiResponse.js";
import Theater from "../models/theatre.model.js";
import Show from "../models/show.model.js";

const SORT_MAP = {
  latest: { releaseDate: -1 },
  rating: { "rating.filmZoneRating": -1, "rating.tmdbRating": -1 },
  title: { title: 1 },
  duration: { durationMinutes: 1 },
};

// GET /api/moviegoer/movies
export const getPublicMovies = async (req, res, next) => {
  try {
    const {
      status = "now-showing",
      search = "",
      language = "",
      genre = "",
      format = "",
      sort = "latest",
    } = req.query;

    const filter = {};

    if (status === "upcoming") {
      filter.status = "upcoming";
    } else if (status === "now-showing") {
      filter.status = { $in: ["now-showing", "released"] };
    } else {
      filter.status = { $ne: "archived" };
    }

    if (search && String(search).trim()) {
      const q = String(search).trim();
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { director: { $regex: q, $options: "i" } },
        { originalLanguage: { $regex: q, $options: "i" } },
        { "cast.name": { $regex: q, $options: "i" } },
      ];
    }

    if (language && String(language).trim()) {
      filter.languages = String(language).trim();
    }

    if (genre && String(genre).trim()) {
      filter.genres = String(genre).trim();
    }

    if (format && String(format).trim()) {
      filter.formats = String(format).trim();
    }

    const sortSpec = SORT_MAP[sort] || SORT_MAP.latest;

    const [movies, languages, genres, formats] = await Promise.all([
      Movie.find(filter)
        .sort(sortSpec)
        .select(
          "title slug posterUrl backdropUrl durationMinutes releaseDate certification originalLanguage languages genres formats rating status isFeatured isRecommended"
        )
        .lean(),
      Movie.distinct("languages", { status: { $ne: "archived" } }),
      Movie.distinct("genres", { status: { $ne: "archived" } }),
      Movie.distinct("formats", { status: { $ne: "archived" } }),
    ]);

    return res.status(200).json(
      new ApiResponse(200, "Movies fetched successfully.", {
        movies,
        filterOptions: {
          languages: languages.filter(Boolean).sort(),
          genres: genres.filter(Boolean).sort(),
          formats: formats.filter(Boolean).sort(),
        },
      })
    );
  } catch (error) {
    next(error);
  }
};


// GET /api/moviegoer/movies/home
export const getHomeMovies = async (req, res, next) => {
  try {
    const CARD_FIELDS =
      "title slug description posterUrl backdropUrl trailerUrl durationMinutes releaseDate certification originalLanguage languages genres formats rating status isFeatured isRecommended";

    const [featured, nowShowing, recommended, upcoming] = await Promise.all([
      Movie.find({ isFeatured: true, status: { $ne: "archived" } })
        .sort({ releaseDate: -1 })
        .limit(5)
        .select(CARD_FIELDS)
        .lean(),
      Movie.find({ status: { $in: ["now-showing", "released"] } })
        .sort({ releaseDate: -1 })
        .limit(8)
        .select(CARD_FIELDS)
        .lean(),
      Movie.find({ isRecommended: true, status: { $ne: "archived" } })
        .sort({ "rating.filmZoneRating": -1, releaseDate: -1 })
        .limit(4)
        .select(CARD_FIELDS)
        .lean(),
      Movie.find({ status: "upcoming" })
        .sort({ releaseDate: 1 })
        .limit(4)
        .select(CARD_FIELDS)
        .lean(),
    ]);

    const heroMovies = featured.length > 0 ? featured : nowShowing.slice(0, 4);

    return res.status(200).json(
      new ApiResponse(200, "Home movies fetched successfully.", {
        heroMovies,
        nowShowing,
        recommended,
        upcoming,
      })
    );
  } catch (error) {
    next(error);
  }
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getTodayDateStr = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${ y }-${ m }-${ d }`;
};

// GET /api/moviegoer/movies/:slug?city=...&date=YYYY-MM-DD
export const getPublicMovieDetails = async (req, res, next) => {
  try {
    const rawSlug = String(req.params.slug || "").trim().toLowerCase();
    if (!rawSlug) {
      throw new ApiError(400, "Movie slug is required.");
    }

    const movie = await Movie.findOne({
      slug: rawSlug,
      status: { $ne: "archived" },
    }).lean();

    if (!movie) {
      throw new ApiError(404, "Movie not found.");
    }

    // City precedence: logged-in DB city -> ?city query param
    const dbCity = String(
      req.user?.moviegoerProfile?.location || ""
    ).trim();
    const queryCity = String(req.query.city || "").trim();
    const resolvedCity = dbCity || queryCity;

    const todayStr = getTodayDateStr();
    let availableDates = [];
    let selectedDate = "";
    let theatersWithShows = [];
    let showLanguages = [];
    let showFormats = [];

    if (resolvedCity) {
      const theaterFilter = {
        status: "approved",
        city: { $regex: `^${ escapeRegex(resolvedCity) }$`, $options: "i" },
      };

      const cityTheaters = await Theater.find(theaterFilter)
        .select(
          "theatreName address city state pincode totalScreens amenities"
        )
        .lean();

      if (cityTheaters.length > 0) {
        const theaterIds = cityTheaters.map((t) => t._id);

        const allUpcomingShows = await Show.find({
          movie: movie._id,
          theater: { $in: theaterIds },
          status: "active",
          showDate: { $gte: todayStr },
        })
          .sort({ showDate: 1, startMinutes: 1 })
          .populate("screen", "name screenNumber soundSystem totalSeats")
          .lean();

        const dateSet = new Set();
        const langSet = new Set();
        const formatSet = new Set();

        for (const s of allUpcomingShows) {
          dateSet.add(s.showDate);
          if (s.language) langSet.add(s.language);
          if (s.format) formatSet.add(s.format);
        }

        availableDates = Array.from(dateSet).sort();
        showLanguages = Array.from(langSet).sort();
        showFormats = Array.from(formatSet).sort();

        const requestedDate = String(req.query.date || "").trim();
        selectedDate =
          requestedDate && dateSet.has(requestedDate)
            ? requestedDate
            : availableDates[0] || "";

        if (selectedDate) {
          const theaterMap = new Map(
            cityTheaters.map((t) => [String(t._id), t])
          );
          const grouped = new Map();

          for (const show of allUpcomingShows) {
            if (show.showDate !== selectedDate) continue;
            const tid = String(show.theater);
            const theaterDoc = theaterMap.get(tid);
            if (!theaterDoc) continue;

            if (!grouped.has(tid)) {
              grouped.set(tid, { theater: theaterDoc, shows: [] });
            }
            grouped.get(tid).shows.push(show);
          }

          theatersWithShows = Array.from(grouped.values()).sort((a, b) =>
            a.theater.theatreName.localeCompare(b.theater.theatreName)
          );
        }
      }
    }

    // Similar movies (matching genre or original language)
    const similarOr = [];
    if (Array.isArray(movie.genres) && movie.genres.length > 0) {
      similarOr.push({ genres: { $in: movie.genres } });
    }
    if (movie.originalLanguage) {
      similarOr.push({ originalLanguage: movie.originalLanguage });
    }

    const similarMovies =
      similarOr.length > 0
        ? await Movie.find({
          _id: { $ne: movie._id },
          status: { $ne: "archived" },
          $or: similarOr,
        })
          .sort({ "rating.filmZoneRating": -1, releaseDate: -1 })
          .limit(4)
          .select(
            "title slug posterUrl durationMinutes releaseDate certification originalLanguage genres formats rating status"
          )
          .lean()
        : [];

    return res.status(200).json(
      new ApiResponse(200, "Movie details fetched successfully.", {
        movie,
        city: resolvedCity,
        availableDates,
        selectedDate,
        showLanguages,
        showFormats,
        theatersWithShows,
        similarMovies,
      })
    );
  } catch (error) {
    next(error);
  }
};

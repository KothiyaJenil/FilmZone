import mongoose from "mongoose";
import Movie from "../models/movie.model.js";
import { ApiError, ApiResponse } from "../utils/ApiResponse.js";

const VALID_STATUSES = new Set([
  "upcoming",
  "now-showing",
  "released",
  "archived",
]);

const VALID_CERTS = new Set(["Not Rated", "U", "UA", "A", "S"]);

const assertValidObjectId = (id, label = "movie ID") => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${ label }.`);
  }
};

const toSlug = (text) =>
  String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const cleanStringArray = (arr) => {
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  const result = [];
  for (const raw of arr) {
    const val = String(raw || "").trim();
    if (!val) continue;
    const key = val.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(val);
    }
  }
  return result;
};

const cleanCastArray = (arr) => {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((member) => ({
      name: String(member?.name || "").trim(),
      characterName: String(member?.characterName || "").trim(),
      profile: member?.profile ? String(member.profile).trim() : null,
    }))
    .filter((member) => member.name.length > 0);
};

const sanitizeMoviePayload = (body) => {
  const title = String(body.title || "").trim();
  const slug = toSlug(body.slug || title);
  const durationMinutes = Number(body.durationMinutes);
  const releaseDate = body.releaseDate ? new Date(body.releaseDate) : null;
  const originalLanguage = String(body.originalLanguage || "").trim();
  const formats = cleanStringArray(body.formats);

  if (!title) throw new ApiError(400, "Movie title is required.");
  if (!slug) throw new ApiError(400, "Valid movie slug is required.");
  if (!Number.isFinite(durationMinutes) || durationMinutes < 1) {
    throw new ApiError(400, "Duration must be at least 1 minute.");
  }
  if (!releaseDate || Number.isNaN(releaseDate.getTime())) {
    throw new ApiError(400, "Valid release date is required.");
  }
  if (!originalLanguage) {
    throw new ApiError(400, "Original language is required.");
  }
  if (formats.length === 0) {
    throw new ApiError(400, "Select at least one exhibition format.");
  }

  const certification = VALID_CERTS.has(body.certification)
    ? body.certification
    : "Not Rated";

  const status = VALID_STATUSES.has(body.status) ? body.status : "upcoming";

  const languages = cleanStringArray([
    originalLanguage,
    ...(Array.isArray(body.languages) ? body.languages : []),
  ]);

  return {
    title,
    slug,
    description: String(body.description || "").trim(),
    posterUrl: body.posterUrl ? String(body.posterUrl).trim() : null,
    backdropUrl: body.backdropUrl ? String(body.backdropUrl).trim() : null,
    trailerUrl: body.trailerUrl ? String(body.trailerUrl).trim() : null,
    durationMinutes: Math.round(durationMinutes),
    releaseDate,
    certification,
    originalLanguage,
    languages,
    genres: cleanStringArray(body.genres),
    formats,
    director: String(body.director || "").trim(),
    cast: cleanCastArray(body.cast),
    status,
    isFeatured: Boolean(body.isFeatured),
    isRecommended: Boolean(body.isRecommended),
  };
};

// GET /api/site-admin/movies
export const getMovies = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status && status !== "all" && VALID_STATUSES.has(status)) {
      filter.status = status;
    }

    if (search && String(search).trim()) {
      const q = String(search).trim();
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { director: { $regex: q, $options: "i" } },
        { originalLanguage: { $regex: q, $options: "i" } },
      ];
    }

    const movies = await Movie.find(filter).sort({ createdAt: -1 }).lean();

    return res
      .status(200)
      .json(new ApiResponse(200, "Movies fetched successfully.", { movies }));
  } catch (error) {
    next(error);
  }
};

// GET /api/site-admin/movies/:movieId
export const getMovieById = async (req, res, next) => {
  try {
    const { movieId } = req.params;
    assertValidObjectId(movieId);

    const movie = await Movie.findById(movieId).lean();
    if (!movie) {
      throw new ApiError(404, "Movie not found.");
    }

    return res
      .status(200)
      .json(new ApiResponse(200, "Movie fetched successfully.", { movie }));
  } catch (error) {
    next(error);
  }
};

// POST /api/site-admin/movies
export const createMovie = async (req, res, next) => {
  try {
    const payload = sanitizeMoviePayload(req.body);

    const existingSlug = await Movie.findOne({ slug: payload.slug });
    if (existingSlug) {
      throw new ApiError(
        409,
        `A movie with slug "${ payload.slug }" already exists.`
      );
    }

    const movie = await Movie.create({
      ...payload,
      source: "manual",
    });

    return res
      .status(201)
      .json(new ApiResponse(201, "Movie added successfully.", { movie }));
  } catch (error) {
    next(error);
  }
};

// PUT /api/site-admin/movies/:movieId
export const updateMovie = async (req, res, next) => {
  try {
    const { movieId } = req.params;
    assertValidObjectId(movieId);

    const movie = await Movie.findById(movieId);
    if (!movie) {
      throw new ApiError(404, "Movie not found.");
    }

    const payload = sanitizeMoviePayload(req.body);

    if (payload.slug !== movie.slug) {
      const existingSlug = await Movie.findOne({
        slug: payload.slug,
        _id: { $ne: movie._id },
      });
      if (existingSlug) {
        throw new ApiError(
          409,
          `Another movie already uses slug "${ payload.slug }".`
        );
      }
    }

    Object.assign(movie, payload);
    await movie.save();

    return res
      .status(200)
      .json(new ApiResponse(200, "Movie updated successfully.", { movie }));
  } catch (error) {
    next(error);
  }
};

// DELETE /api/site-admin/movies/:movieId
export const deleteMovie = async (req, res, next) => {
  try {
    const { movieId } = req.params;
    assertValidObjectId(movieId);

    const deleted = await Movie.findByIdAndDelete(movieId);
    if (!deleted) {
      throw new ApiError(404, "Movie not found.");
    }

    return res
      .status(200)
      .json(new ApiResponse(200, "Movie deleted successfully.", deleted));
  } catch (error) {
    next(error);
  }
};

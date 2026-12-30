import mongoose from "mongoose";

const { Schema, model } = mongoose;

const castSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    characterName: {
      type: String,
      trim: true,
      default: "",
    },
    profile: {
      type: String,
      trim: true,
      default: null,
    },
  },
  { _id: false }
);

const ratingSchema = new Schema(
  {
    tmdbRating: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },
    filmZoneRating: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },
    reviewCount: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  { _id: false }
);

const movieSchema = new Schema(
  {
    tmdbId: {
      type: Number,
      unique: true,
      sparse: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    posterUrl: {
      type: String,
      default: null,
    },
    backdropUrl: {
      type: String,
      default: null,
    },
    trailerUrl: {
      type: String,
      default: null,
    },
    durationMinutes: {
      type: Number,
      min: 1,
      required: true,
    },
    releaseDate: {
      type: Date,
      required: true,
    },
    certification: {
      type: String,
      trim: true,
      default: "Not Rated",
    },
    originalLanguage: {
      type: String,
      required: true,
      trim: true,
    },
    languages: {
      type: [String],
      default: [],
    },
    genres: {
      type: [String],
      default: [],
    },
    formats: {
      type: [String],
      default: [],
    },
    rating: {
      type: ratingSchema,
      default: () => ({}),
    },
    director: {
      type: String,
      trim: true,
      default: "",
    },
    cast: {
      type: [castSchema],
      default: [],
    },
    status: {
      type: String,
      enum: ["upcoming", "now-showing", "released", "archived"],
      default: "upcoming",
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isRecommended: {
      type: Boolean,
      default: false,
    },
    source: {
      type: String,
      enum: ["tmdb", "manual"],
      default: "manual",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

movieSchema.index({ title: "text", description: "text" });
movieSchema.index({ status: 1, releaseDate: 1 });
movieSchema.index({ isFeatured: 1, status: 1 });
movieSchema.index({ isRecommended: 1, status: 1 });
movieSchema.index({ genres: 1 });
movieSchema.index({ languages: 1 });

const Movie = model("Movie", movieSchema);

export default Movie;

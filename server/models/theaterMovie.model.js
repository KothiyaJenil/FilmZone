import mongoose from "mongoose";

const { Schema, model } = mongoose;

const theaterMovieSchema = new Schema(
  {
    theater: {
      type: Schema.Types.ObjectId,
      ref: "Theater",
      required: true,
      index: true,
    },
    movie: {
      type: Schema.Types.ObjectId,
      ref: "Movie",
      required: true,
      index: true,
    },
    addedBy: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

theaterMovieSchema.index({ theater: 1, movie: 1 }, { unique: true });

const TheaterMovie = model("TheaterMovie", theaterMovieSchema);

export default TheaterMovie;

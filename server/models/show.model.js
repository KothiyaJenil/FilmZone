import mongoose from "mongoose";

const { Schema, model } = mongoose;

const priceOverridesSchema = new Schema(
  {
    standard: { type: Number, min: 0, default: null },
    premium: { type: Number, min: 0, default: null },
    recliner: { type: Number, min: 0, default: null },
    wheelchair: { type: Number, min: 0, default: null },
  },
  { _id: false }
);

const showSchema = new Schema(
  {
    theater: {
      type: Schema.Types.ObjectId,
      ref: "Theater",
      required: true,
      index: true,
    },
    screen: {
      type: Schema.Types.ObjectId,
      ref: "Screen",
      required: true,
      index: true,
    },
    movie: {
      type: Schema.Types.ObjectId,
      ref: "Movie",
      required: true,
      index: true,
    },
    showDate: {
      type: String, // "YYYY-MM-DD" (avoids UTC shift bugs)
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, "showDate must be YYYY-MM-DD"],
      index: true,
    },
    startTime: {
      type: String, // "HH:mm" (24-hour)
      required: true,
      match: [/^\d{2}:\d{2}$/, "startTime must be HH:mm"],
    },
    endTime: {
      type: String, // "HH:mm" (calculated from movie duration + buffer)
      required: true,
    },
    startMinutes: {
      type: Number,
      required: true,
    },
    endMinutes: {
      type: Number,
      required: true,
    },
    language: {
      type: String,
      required: true,
      trim: true,
    },
    format: {
      type: String,
      required: true,
      trim: true,
    },
    priceOverrides: {
      type: priceOverridesSchema,
      default: () => ({}),
    },
    status: {
      type: String,
      enum: ["active", "cancelled"],
      default: "active",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

showSchema.index({ theater: 1, showDate: 1, startMinutes: 1 });
showSchema.index({ screen: 1, showDate: 1, status: 1 });

const Show = model("Show", showSchema);

export default Show;

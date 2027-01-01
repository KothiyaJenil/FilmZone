import { Schema, model } from "mongoose";

const languageSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Language name is required"],
      trim: true,
      unique: true,
    },
    code: {
      type: String,
      required: [true, "ISO code is required"],
      trim: true,
      lowercase: true,
      unique: true,
      maxlength: [10, "ISO code must be 10 characters or fewer"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true, versionKey: false }
);

const genreSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Genre name is required"],
      trim: true,
      unique: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true, versionKey: false }
);

const formatSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Format name is required"],
      trim: true,
      unique: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true, versionKey: false }
);

export const Language = model("Language", languageSchema);
export const Genre = model("Genre", genreSchema);
export const MovieFormat = model("MovieFormat", formatSchema);

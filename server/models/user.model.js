import mongoose from "mongoose";

import { generateToken } from "../service/auth.service.js";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    googleId: {
      type: String,
      default: null,
      sparse: true,
      unique: true,
    },

    phoneNumber: {
      type: String,
      default: null,
      trim: true,
    },

    profilePicture: {
      type: String,
      default: null,
    },

    role: {
      type: String,
      enum: ["MOVIEGOER", "THEATER_ADMIN", "SITE_ADMIN"],
      default: "MOVIEGOER",
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ username: 1, email: 1 }, { unique: true });

userSchema.methods.generateAccessToken = function () {
  return generateToken(this)
}

const User = mongoose.model("user", userSchema);

export default User;

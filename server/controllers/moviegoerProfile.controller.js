import User from "../models/user.model.js";
import AsyncHandler from "../utils/AsyncHandler.js";
import { ApiError, ApiResponse } from "../utils/ApiResponse.js";

const ALLOWED_GENDERS = ["MALE", "FEMALE", "OTHER"];
const ALLOWED_MARRIED = ["married", "unmarried"];

const serializeUser = (user) => {
  const profile = user.moviegoerProfile || {};
  return {
    id: user._id,
    name: user.username,
    email: user.email,
    avatar: user.profilePicture,
    role: user.role,
    phoneNumber: user.phoneNumber || null,
    moviegoerProfile: {
      dateOfBirth: profile.dateOfBirth || null,
      gender: profile.gender || null,
      marriedStatus: profile.marriedStatus || null,
      anniversaryDate: profile.anniversaryDate || null,
      location: profile.location || "",
    },
  };
};

export const getMoviegoerProfile = AsyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("-__v");
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return res.status(200).json(
    new ApiResponse(200, "Profile fetched successfully", {
      user: serializeUser(user),
    })
  );
});

export const updateMoviegoerProfile = AsyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // Ensure nested subdocument exists before mutating fields
  if (!user.moviegoerProfile) {
    user.moviegoerProfile = {};
  }

  const {
    username,
    phoneNumber,
    dateOfBirth,
    gender,
    marriedStatus,
    anniversaryDate,
    location,
  } = req.body;

  if (username !== undefined) {
    const cleanedName = String(username || "").trim();
    if (!cleanedName) {
      throw new ApiError(400, "Username cannot be empty");
    }
    user.username = cleanedName;
  }

  if (phoneNumber !== undefined) {
    const cleaned = phoneNumber ? String(phoneNumber).trim() : "";
    if (cleaned && !/^[0-9+\-\s]{7,15}$/.test(cleaned)) {
      throw new ApiError(400, "Enter a valid phone number");
    }
    user.phoneNumber = cleaned || null;
  }

  if (gender !== undefined) {
    if (gender !== null && gender !== "" && !ALLOWED_GENDERS.includes(gender)) {
      throw new ApiError(400, "Invalid gender value");
    }
    user.moviegoerProfile.gender = gender || null;
  }

  if (marriedStatus !== undefined) {
    if (
      marriedStatus !== null &&
      marriedStatus !== "" &&
      !ALLOWED_MARRIED.includes(marriedStatus)
    ) {
      throw new ApiError(400, "Invalid married status value");
    }
    user.moviegoerProfile.marriedStatus = marriedStatus || null;

    if (user.moviegoerProfile.marriedStatus !== "married") {
      user.moviegoerProfile.anniversaryDate = null;
    }
  }

  if (
    anniversaryDate !== undefined &&
    user.moviegoerProfile.marriedStatus === "married"
  ) {
    if (!anniversaryDate) {
      user.moviegoerProfile.anniversaryDate = null;
    } else {
      const parsed = new Date(anniversaryDate);
      if (Number.isNaN(parsed.getTime())) {
        throw new ApiError(400, "Invalid anniversary date");
      }
      if (parsed > new Date()) {
        throw new ApiError(400, "Anniversary date cannot be in the future");
      }
      user.moviegoerProfile.anniversaryDate = parsed;
    }
  }

  if (dateOfBirth !== undefined) {
    if (!dateOfBirth) {
      user.moviegoerProfile.dateOfBirth = null;
    } else {
      const parsed = new Date(dateOfBirth);
      if (Number.isNaN(parsed.getTime())) {
        throw new ApiError(400, "Invalid date of birth");
      }
      if (parsed > new Date()) {
        throw new ApiError(400, "Date of birth cannot be in the future");
      }
      user.moviegoerProfile.dateOfBirth = parsed;
    }
  }

  if (location !== undefined) {
    user.moviegoerProfile.location = String(location || "").trim();
  }

  await user.save();

  return res.status(200).json(
    new ApiResponse(200, "Profile updated successfully", {
      user: serializeUser(user),
    })
  );
});

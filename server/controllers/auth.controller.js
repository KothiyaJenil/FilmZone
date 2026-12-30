import { OAuth2Client } from "google-auth-library";

import User from "../models/user.model.js";
import { ApiError, ApiResponse } from "../utils/ApiResponse.js";
import AsyncHandler from "../utils/AsyncHandler.js";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const isProd = process.env.NODE_ENV === "production";

const serializeUser = (user) => {
  const profile = user.moviegoerProfile || {};
  return {
    id: user._id,
    name: user.username,
    email: user.email,
    avatar: user.profilePicture,
    role: user.role,
    location: profile.location || "",
    phoneNumber: user?.phoneNumber ?? null,
    moviegoerProfile: {
      dateOfBirth: profile.dateOfBirth || null,
      gender: profile.gender || null,
      marriedStatus: profile.marriedStatus || null,
      anniversaryDate: profile.anniversaryDate || null,
      location: profile.location || "",
    },
  };
};

const baseCookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax",
};

const cookieOptions = {
  ...baseCookieOptions,
  maxAge: 24 * 60 * 60 * 1000,
};

export const googleLogin = AsyncHandler(async (req, res) => {
  try {
    const { credential } = req.body;

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload?.email || !payload.email_verified) {
      throw new ApiError(401, "Google email is not verified");
    }

    const { sub: googleId, email, name, picture } = payload;
    let user = await User.findOne({ $or: [{ googleId }, { email }] });

    if (!user) {
      user = await User.create({
        username: name,
        email,
        googleId,
        profilePicture: picture,
        role: "MOVIEGOER",
        lastLoginAt: new Date(),
      });
    } else {
      user.lastLoginAt = new Date();
      await user.save();
    }

    const token = user.generateAccessToken();
    res.cookie("filmZone_token", token, cookieOptions);

    return res.status(200).json(
      new ApiResponse(200, "Google Authentication successful", {
        user: serializeUser(user),
      })
    );
  } catch (error) {
    throw new ApiError(401, `Google authentication is failed ${error.message}`);
  }
});

export const getMe = AsyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, "user fetched", { user: serializeUser(req.user) }));
});

export const logout = AsyncHandler(async (req, res) => {
  res.clearCookie("filmZone_token", baseCookieOptions);
  return res
    .status(200)
    .json(new ApiResponse(200, "logged out successfully", null));
});

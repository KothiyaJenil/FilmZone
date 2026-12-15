import { OAuth2Client } from "google-auth-library";

import User from "../models/user.model.js";
import { ApiError, ApiResponse } from "../utils/ApiResponse.js";


const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const serializeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar,
  role: user.role,
});

export const googleLogin = async (req, res) => {
  try {
    const { credential, role } = req.body;

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();
    console.log(payload);
    console.log(role);

    const { sub: googleId, email, name, picture } = payload;
    let user = await User.findOne({ $or: [{ googleId }, { email }] });

    if (!user) {
      user = await User.create({
        username: name,
        email,
        googleId,
        profilePicture: picture,
        role,
        lastLoginAt: new Date()
      })
    }
    else {
      if (!user.googleId) {
        user.googleId = googleId;
      }
      user.lastLoginAt = new Date();
    }
    const token = user.generateAccessToken();
    return res.status(200).json(new ApiResponse(200, "Google Authentication successful", {
      user: serializeUser(user),
      token
    }))
  } catch (error) {
    throw new ApiError(401, `Google authentication is failed ${ error.message }`)
  }
}


export const getMe = async (req, res) => {
  return res.status(200).json(new ApiResponse({ user: serializeUser(req.user) }))
}

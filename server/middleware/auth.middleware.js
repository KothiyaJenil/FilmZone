import jwt from 'jsonwebtoken';


import AsyncHandler from '../utils/AsyncHandler.js';
import { ApiError } from '../utils/ApiResponse.js';
import User from '../models/user.model.js';


export const protect = AsyncHandler(async (req, res, next) => {

  const bearerHeader = req.header("Authorization");
  const token = req.cookies?.filmZone_token || (bearerHeader?.startsWith("Bearer ") ? bearerHeader.split(' ')[1] : null)

  if (!token) {
    throw new ApiError(401, "Unauthorized: Access token is missing");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new ApiError(401, "Unauthorized, invalid or expired token");
  }

  const user = await User.findById(decoded.id).select('-__v');
  if (!user) {
    throw new ApiError(401, "User no longer exists");
  }

  req.user = user;
  next();

});

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new ApiError(403, 'Forbidden: insufficient permissions'));
  }
  next();
};

export const optionalProtect = AsyncHandler(async (req, _res, next) => {
  const bearerHeader = req.header("Authorization");
  const token =
    req.cookies?.filmZone_token ||
    (bearerHeader?.startsWith("Bearer ") ? bearerHeader.split(" ")[1] : null);

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-__v");
    req.user = user || null;
  } catch {
    req.user = null;
  }

  next();
});

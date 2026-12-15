import jwt from 'jsonwebtoken';


import AsyncHandler from '../utils/AsyncHandler.js';
import { ApiError } from '../utils/ApiResponse.js';
import User from '../models/user.model.js';


export const protect = AsyncHandler(async (req, res, next) => {
  const authHeader = req.header("Authorization");
  if (!authHeader?.startsWith('Bearer ')) {
    throw new ApiError(401, "not authorized, no token");
  }

  const token = authHeader.split(' ')[1];
  console.log("token", token);

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  console.log("decoded data : ", decoded);


  const user = await User.findById(decoded._id).select('-__v');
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

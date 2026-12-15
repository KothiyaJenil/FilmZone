import jwt from 'jsonwebtoken';


import AsyncHandler from '../utils/AsyncHandler.js';
import { ApiError } from '../utils/ApiResponse.js';
import User from '../models/user.model.js';


export const protect = AsyncHandler(async (req, res, next) => {
  const authHeader = req.header.authorization;
  if (!authHeader?.startWith('Bearer ')) {
    return new ApiError(401, "not authorized, no token");
  }

  const token = authHeader.split(' ')[1];
  console.log("token", token);

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  console.log("decoded data : ", decoded);


  const user = await User.findById(decoded.id).select('-_v');
  if (!user) {
    return new ApiError(401, "User no longer exists");
  }

  res.user = user;
  next();

});

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return new ApiError(403, "Forbidden: insufficient permissions")
  }
  next();
};

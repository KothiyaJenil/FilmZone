import express from "express";

import { getMe, googleLogin, logout } from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { loginRateLimiter } from "../middleware/rateLimit.middleware.js";


const authRouter = express.Router();

authRouter.post('/google', loginRateLimiter, googleLogin);
authRouter.get("/me", protect, getMe);
authRouter.post("/logout", protect, logout);

export default authRouter;

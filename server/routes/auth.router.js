import express from "express";

import { getMe, googleLogin } from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.middleware.js";


const authRouter = express.Router();

authRouter.post('/google', googleLogin);
authRouter.get("/me", protect, getMe)

export default authRouter;

import { Router } from "express";
import { protect } from "../middleware/auth.middleware.js";
import { getMoviegoerProfile, updateMoviegoerProfile } from "../controllers/moviegoerProfile.controller.js";

const moviegoerRouter = Router();

moviegoerRouter
  .route("/profile")
  .get(protect, getMoviegoerProfile)
  .post(protect, updateMoviegoerProfile)

export default moviegoerRouter;

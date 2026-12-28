import { Router } from "express";
import { protect } from "../middleware/auth.middleware.js";
import { getMoviegoerProfile, updateMoviegoerProfile } from "../controllers/moviegoerProfile.controller.js";
import moviegoerTheaterRouter from "./moviegoerRoutes/moviegoerTheater.router.js";

const moviegoerRouter = Router();

moviegoerRouter
  .route("/profile")
  .get(protect, getMoviegoerProfile)
  .post(protect, updateMoviegoerProfile)

moviegoerRouter.use("/theater", moviegoerTheaterRouter)

export default moviegoerRouter;

import { Router } from "express";
import { protect } from "../middleware/auth.middleware.js";
import { getMoviegoerProfile, updateMoviegoerProfile } from "../controllers/moviegoerProfile.controller.js";
import moviegoerTheaterRouter from "./moviegoerRoutes/moviegoerTheater.router.js";
import moviegoerMovieRouter from "./moviegoerRoutes/moviegoerMovie.router.js";

const moviegoerRouter = Router();

moviegoerRouter
  .route("/profile")
  .get(protect, getMoviegoerProfile)
  .post(protect, updateMoviegoerProfile)

moviegoerRouter.use("/theaters", moviegoerTheaterRouter)

moviegoerRouter.use("/movies", moviegoerMovieRouter)

export default moviegoerRouter;

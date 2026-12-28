import { Router } from "express";
import { protect } from "../middleware/auth.middleware.js";
import { getMoviegoerProfile, updateMoviegoerProfile } from "../controllers/moviegoerProfile.controller.js";
import theaterRouter from "./moviegoerRoutes/theater.route.js";

const moviegoerRouter = Router();

moviegoerRouter
  .route("/profile")
  .get(protect, getMoviegoerProfile)
  .post(protect, updateMoviegoerProfile)

moviegoerRouter.use("/theater", theaterRouter)

export default moviegoerRouter;

import { Router } from "express";
import {
  getMyTheaterProfile,
  updateMyTheaterProfile,
} from "../controllers/theater.controller.js";
import {
  addMovieToTheater,
  getAvailableMoviesForTheater,
  removeMovieFromTheater,
} from "../controllers/theaterShow.controller.js";
import { authorize, protect } from "../middleware/auth.middleware.js";
import theaterScreenRoute from "./theaterAdminRouts/theaterScreen.route.js";
import theaterSHowRouter from "./theaterAdminRouts/theaterShowRoute.js";
import { getTheaterAdminDashboard } from "../controllers/dashboard.controller.js";

const theaterAdminRouter = Router();

theaterAdminRouter.use(protect, authorize("THEATER_ADMIN"));
theaterAdminRouter.get("/dashboard", getTheaterAdminDashboard);
theaterAdminRouter
  .route("/profile")
  .get(getMyTheaterProfile)
  .put(updateMyTheaterProfile);

// Theater Admin — Movies Library
theaterAdminRouter.get("/movies", getAvailableMoviesForTheater);
theaterAdminRouter.post("/movies", addMovieToTheater);
theaterAdminRouter.delete("/movies/:movieId", removeMovieFromTheater);

theaterAdminRouter.use("/screens", theaterScreenRoute);
theaterAdminRouter.use("/shows", theaterSHowRouter);

export default theaterAdminRouter;

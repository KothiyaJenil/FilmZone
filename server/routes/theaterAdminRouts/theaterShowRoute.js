import { Router } from "express";
import {
  createTheaterShow,
  deleteTheaterShow,
  getTheaterShows,
} from "../../controllers/theaterShow.controller.js";

const theaterSHowRouter = Router();

// Already protected by theaterAdminRouter.use(protect, authorize("THEATER_ADMIN"))
theaterSHowRouter.get("/", getTheaterShows);
theaterSHowRouter.post("/", createTheaterShow);
theaterSHowRouter.delete("/:showId", deleteTheaterShow);

export default theaterSHowRouter;

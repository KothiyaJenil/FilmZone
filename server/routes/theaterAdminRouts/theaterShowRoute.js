import { Router } from "express";
import {
  createTheaterShow,
  deleteTheaterShow,
  getTheaterShows,
} from "../../controllers/theaterShow.controller.js";

const theaterSHowRouter = Router();

 
theaterSHowRouter.get("/", getTheaterShows);
theaterSHowRouter.post("/", createTheaterShow);
theaterSHowRouter.delete("/:showId", deleteTheaterShow);

export default theaterSHowRouter;

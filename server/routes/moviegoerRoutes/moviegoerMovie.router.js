import { Router } from "express";
import {
  getHomeMovies,
  getPublicMovies,
} from "../../controllers/publicMovie.controller.js";

const moviegoerMovieRouter = Router();

// Public (guests & logged-in users)
moviegoerMovieRouter.get("/", getPublicMovies);
moviegoerMovieRouter.get("/home", getHomeMovies);

export default moviegoerMovieRouter;

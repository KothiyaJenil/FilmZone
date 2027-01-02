import { Router } from "express";
import {
  getHomeMovies,
  getPublicMovieDetails,
  getPublicMovies,
} from "../../controllers/publicMovie.controller.js";
import { optionalProtect } from "../../middleware/auth.middleware.js";

const moviegoerMovieRouter = Router();

 
moviegoerMovieRouter.get("/", getPublicMovies);
moviegoerMovieRouter.get("/home", getHomeMovies);
moviegoerMovieRouter.get("/:slug", optionalProtect, getPublicMovieDetails);

export default moviegoerMovieRouter;

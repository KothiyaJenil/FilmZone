import { Router } from "express";
import {
  getMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
} from "../../controllers/movie.controller.js";
import { authorize, protect } from "../../middleware/auth.middleware.js";

const siteMovieRouter = Router();

siteMovieRouter.use(protect, authorize("SITE_ADMIN"));

siteMovieRouter.get("/", getMovies);
siteMovieRouter.post("/", createMovie);
siteMovieRouter.get("/:movieId", getMovieById);
siteMovieRouter.put("/:movieId", updateMovie);
siteMovieRouter.delete("/:movieId", deleteMovie);

export default siteMovieRouter;

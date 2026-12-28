import { Router } from "express"
import { searchMovieByName } from "../../controllers/movie.controller.js";


const movieRouter = Router();

movieRouter.post("/search", searchMovieByName)

export default movieRouter;

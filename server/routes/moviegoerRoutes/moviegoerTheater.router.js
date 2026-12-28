import { Router } from "express";
import { registerTheater } from "../../controllers/theater.controller.js";
import { protect } from "../../middleware/auth.middleware.js";

const moviegoerTheaterRouter = Router();

moviegoerTheaterRouter.post("/theater-registration", protect, registerTheater)

export default moviegoerTheaterRouter;

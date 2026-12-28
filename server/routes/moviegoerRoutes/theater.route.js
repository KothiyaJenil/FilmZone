import { Router } from "express";
import { registerTheater } from "../../controllers/theater.controller.js";
import { protect } from "../../middleware/auth.middleware.js";

const theaterRouter = Router();

theaterRouter.post("/theater-registration", protect, registerTheater)

export default theaterRouter;

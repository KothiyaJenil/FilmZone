import { Router } from "express";
import { registerTheater } from "../../controllers/theater.controller.js";
import {
  authorize,
  optionalProtect,
  protect,
} from "../../middleware/auth.middleware.js";
import {
  getPublicTheaterDetails,
  getPublicTheaters,
} from "../../controllers/theaterShow.controller.js";

const moviegoerTheaterRouter = Router();

moviegoerTheaterRouter.post(
  "/theater-registration",
  protect,
  authorize("MOVIEGOER"),
  registerTheater
);

moviegoerTheaterRouter.get("/", optionalProtect, getPublicTheaters);
moviegoerTheaterRouter.get(
  "/:theaterId",
  optionalProtect,
  getPublicTheaterDetails
);

export default moviegoerTheaterRouter;

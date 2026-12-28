import { Router } from "express";
import { getMyTheaterProfile, updateMyTheaterProfile } from "../controllers/theater.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const theaterAdminRouter = Router();

theaterAdminRouter
  .route("/profile")
  .get(protect, protect, getMyTheaterProfile)
  .put(protect, protect, updateMyTheaterProfile);

export default theaterAdminRouter;

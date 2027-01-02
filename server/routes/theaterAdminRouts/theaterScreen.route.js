import { Router } from "express";
import {
  autoGenerateScreens,
  createScreen,
  deleteScreen,
  getScreens,
  updateScreen,
  getScreenById,
  saveScreenSeatLayout,
} from "../../controllers/screen.controller.js";

const theaterScreenRoute = Router();

 
theaterScreenRoute.get("/", getScreens);
theaterScreenRoute.post("/", createScreen);
theaterScreenRoute.post("/auto-generate", autoGenerateScreens);
theaterScreenRoute.get("/:screenId", getScreenById);
theaterScreenRoute.put("/:screenId", updateScreen);
theaterScreenRoute.delete("/:screenId", deleteScreen);
theaterScreenRoute.put("/:screenId/seat-layout", saveScreenSeatLayout);

export default theaterScreenRoute;

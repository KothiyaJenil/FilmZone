import { Router } from "express";
import { authorize, protect } from "../../middleware/auth.middleware.js";
import {
  addCity,
  getCity,
  updateCity,
} from "../../controllers/cities.controller.js";

export const cityRoute = Router();

cityRoute.get("/get-cities", getCity);
cityRoute.post("/add-cities", protect, authorize("SITE_ADMIN"), addCity);
cityRoute.put("/update-cities/:stateId/:cityId", protect, authorize("SITE_ADMIN"), updateCity);

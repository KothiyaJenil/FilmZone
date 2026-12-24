import express from "express"
import { protect } from "../../middleware/auth.middleware.js";
import { addCity, getCity, updateCity } from "../../controllers/cities.controller.js";


export const cityRoute = express.Router();

// cities
cityRoute.get("/get-cities", protect, getCity)
cityRoute.post("/add-cities", protect, addCity)
cityRoute.put("/update-cities/:stateId/:cityId", protect, updateCity)

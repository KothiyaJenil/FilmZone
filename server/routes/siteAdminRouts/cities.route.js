import express from "express"
import { protect } from "../../middleware/auth.middleware.js";
import { addCity, getCity } from "../../controllers/cities.controller.js";


export const cityRoute = express.Router();

// cities
cityRoute.get("/get-cities", protect, getCity)
cityRoute.post("/add-cities", protect, addCity)

import express from "express"
import { cityRoute } from "./siteAdminRouts/cities.route.js";

export const siteAdminRoute = express.Router();

// cities
siteAdminRoute.use("/cities", cityRoute);

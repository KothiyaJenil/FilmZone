import { Router } from "express"
import { cityRoute } from "./siteAdminRoutes/cities.route.js";
import movieRouter from "./siteAdminRoutes/movie.route.js";

const siteAdminRouter = Router();

// cities
siteAdminRouter.use("/cities", cityRoute);
siteAdminRouter.use("/movies", movieRouter)

export default siteAdminRouter

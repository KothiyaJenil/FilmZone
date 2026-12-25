import { Router } from "express"
import { cityRoute } from "./siteAdminRoutes/cities.route.js";

const siteAdminRouter = Router();

// cities
siteAdminRouter.use("/cities", cityRoute);


export default siteAdminRouter

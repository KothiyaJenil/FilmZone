import { Router } from "express"
import { cityRoute } from "./siteAdminRoutes/cities.route.js";
import siteAdminTheaterRouter from "./siteAdminRoutes/siteAdminTheater.router.js";
const siteAdminRouter = Router();

siteAdminRouter.use("/cities", cityRoute);
siteAdminRouter.use("/theater", siteAdminTheaterRouter);

export default siteAdminRouter;

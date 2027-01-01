import { Router } from "express";
import {
  approveTheater,
  getTheaterApprovals,
  rejectTheater,
  suspendTheater,
} from "../controllers/theater.controller.js";
import { authorize, protect } from "../middleware/auth.middleware.js";
import { cityRoute } from "./siteAdminRoutes/cities.route.js";
import { getSiteAdminDashboard } from "../controllers/dashboard.controller.js";
import siteAdminTheaterRouter from "./siteAdminRoutes/siteAdminTheater.router.js";
import siteMovieRouter from "./siteAdminRoutes/movies.route.js";
import masterDataRouter from "./siteAdminRoutes/masterData.route.js";

const siteAdminRouter = Router();

siteAdminRouter.use("/cities", cityRoute)
siteAdminRouter.use("/master-data", masterDataRouter);

siteAdminRouter.use(protect, authorize("SITE_ADMIN"));
siteAdminRouter.get("/dashboard", getSiteAdminDashboard)

siteAdminRouter.use("/movies", siteMovieRouter)
siteAdminRouter.use("/theaters", siteAdminTheaterRouter)


export default siteAdminRouter;

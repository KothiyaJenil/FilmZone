import { Router } from "express";
import {
  approveTheater,
  getTheaterApprovals,
  rejectTheater,
  suspendTheater,
} from "../controllers/theater.controller.js";
import { authorize, protect } from "../middleware/auth.middleware.js";
import { cityRoute } from "./siteAdminRoutes/cities.route.js";

const siteAdminTheaterRouter = Router();

siteAdminTheaterRouter.use("/cities", cityRoute)

siteAdminTheaterRouter.use(protect, authorize("SITE_ADMIN"));

siteAdminTheaterRouter.get("/theater-approvals", getTheaterApprovals);
siteAdminTheaterRouter.patch("/theater-approvals/:id/approve", approveTheater);
siteAdminTheaterRouter.patch("/theater-approvals/:id/reject-theater", rejectTheater);
siteAdminTheaterRouter.patch("/theater-approvals/:id/suspend-theater", suspendTheater);

export default siteAdminTheaterRouter;

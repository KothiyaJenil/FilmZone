import { Router } from "express";
import { approveTheater, getTheaterApprovals, rejectTheater, suspendTheater } from "../../controllers/theater.controller.js";
import { protect } from "../../middleware/auth.middleware.js";

const siteAdminTheaterRouter = Router();


siteAdminTheaterRouter.get("/theater-approvals", protect, getTheaterApprovals);
siteAdminTheaterRouter.patch("/theater-approvals/:id/approve", protect, approveTheater);
siteAdminTheaterRouter.patch("/theater-approvals/:id/reject-theater", protect, rejectTheater);
siteAdminTheaterRouter.patch("/theater-approvals/:id/suspend-theater", protect, suspendTheater);


export default siteAdminTheaterRouter;

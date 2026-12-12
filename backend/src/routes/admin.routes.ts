import { Router } from "express";
import {
  approve,
  getCourse,
  getOverview,
  getReviewQueue,
  listCourses,
  reject,
} from "../controllers/admin.controller.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";

const router = Router();

// Staff-only console. Admins and superadmins read and decide; instructors
// never reach it.
router.use(requireAuth, requireRole("admin", "superadmin"));

router.get("/overview", getOverview);
router.get("/review-queue", getReviewQueue);
router.get("/courses", listCourses);
router.get("/courses/:courseId", getCourse);
router.post("/courses/:courseId/approve", approve);
router.post("/courses/:courseId/reject", reject);

export default router;

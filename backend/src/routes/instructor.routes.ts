import { Router } from "express";
import {
  getMyAnalytics,
  getMyProfile,
  postOnboarding,
  putMyProfile,
} from "../controllers/instructor.controller.js";
import { listInstructorReviews } from "../controllers/review.controller.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";

const router = Router();

router.post("/onboarding", requireAuth, postOnboarding);
router.get("/me", requireAuth, getMyProfile);
router.put("/me", requireAuth, requireRole("instructor"), putMyProfile);

// Ownership is enforced in the service: only the caller's own courses count.
router.get(
  "/reviews",
  requireAuth,
  requireRole("instructor", "admin", "superadmin"),
  listInstructorReviews,
);

router.get(
  "/analytics",
  requireAuth,
  requireRole("instructor", "admin", "superadmin"),
  getMyAnalytics,
);

export default router;

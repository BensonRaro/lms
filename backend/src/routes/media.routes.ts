import { Router } from "express";
import {
  learnerLessonVideoUrl,
  lessonVideoUrl,
} from "../controllers/media.controller.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";

const router = Router();

// Learner playback resolves by lesson id and checks enrollment or preview
// inside the service. Guests may fetch the free-preview lesson only.
router.post("/learn/lesson-video-url", learnerLessonVideoUrl);

// Editor previews are limited to course authors and staff.
router.use(requireAuth, requireRole("instructor", "admin", "superadmin"));
router.post("/lesson-video-url", lessonVideoUrl);

export default router;

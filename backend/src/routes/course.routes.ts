import { Router } from "express";
import {
  createCourse,
  getOne,
  listMine,
  listPublished,
  listTopRated,
  removeCourse,
  submitCourse,
  updateCourse,
} from "../controllers/course.controller.js";
import {
  completeLesson,
  enroll,
  getCourse,
  saveProgress,
  startCheckout,
} from "../controllers/learning.controller.js";
import { issueCourseCertificate } from "../controllers/certificate.controller.js";
import {
  commentOnCourse,
  listReviews,
  rateCourse,
} from "../controllers/review.controller.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";
import {
  checkoutLimiter,
  certificateLimiter,
  progressLimiter,
  qaPostLimiter,
  uploadSignLimiter,
} from "../middlewares/rate-limit.js";

const router = Router();

// Public catalog, course page and reviews. Declared before the auth gate so
// guests can browse; the services only ever return published courses.
router.get("/", listPublished);
router.get("/top-rated", listTopRated);
router.get("/:courseId/learn", getCourse);
router.get("/:courseId/reviews", listReviews);

// Any signed-in user can enroll in a free course and save their own progress.
router.use(requireAuth);
router.post("/:courseId/enroll", enroll);
router.post("/:courseId/checkout", checkoutLimiter, startCheckout);
router.put(
  "/:courseId/lessons/:lessonId/progress",
  progressLimiter,
  saveProgress,
);
router.post(
  "/:courseId/lessons/:lessonId/complete",
  progressLimiter,
  completeLesson,
);
router.post(
  "/:courseId/certificate",
  certificateLimiter,
  issueCourseCertificate,
);
router.put("/:courseId/reviews/rating", qaPostLimiter, rateCourse);
router.post("/:courseId/reviews/comments", qaPostLimiter, commentOnCourse);

// Every other course endpoint is instructor-scoped; ownership is enforced in
// the service by always filtering on the session user id.
router.use(requireRole("instructor", "admin", "superadmin"));

router.get("/mine", listMine);
router.post("/", createCourse);
router.get("/:courseId", getOne);
router.put("/:courseId", updateCourse);
router.post("/:courseId/submit", submitCourse);
router.delete("/:courseId", removeCourse);

export default router;

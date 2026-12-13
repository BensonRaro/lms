import { Router } from "express";
import { getOneCertificate } from "../controllers/certificate.controller.js";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

// Certificates are private to the learner who earned them.
router.use(requireAuth);
router.get("/:certificateNumber", getOneCertificate);

export default router;

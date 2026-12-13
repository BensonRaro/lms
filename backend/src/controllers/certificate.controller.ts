import type { NextFunction, Request, Response } from "express";
import { getSession } from "../middlewares/auth.js";
import { AppError } from "../middlewares/error.js";
import {
  getLearnerCertificate,
  issueCertificate,
} from "../services/certificate.service.js";

/** Express 5 types params loosely; a malformed value is simply not found. */
function paramFrom(
  req: Request,
  name: "courseId" | "certificateNumber",
) {
  const value = req.params[name];

  if (typeof value !== "string" || value.length === 0) {
    throw new AppError(404, "NOT_FOUND", "This page could not be found.");
  }

  return value;
}

/** POST /api/courses/:courseId/certificate — issue or return the certificate. */
export async function issueCourseCertificate(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const data = await issueCertificate(
      getSession(res),
      paramFrom(req, "courseId"),
    );
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

/** GET /api/certificates/:certificateNumber — the caller's own certificate. */
export async function getOneCertificate(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const data = await getLearnerCertificate(
      getSession(res),
      paramFrom(req, "certificateNumber"),
    );
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

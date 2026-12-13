import { api } from "./client";

/** A completed course certificate, owned by the signed-in learner. */
export type Certificate = {
  id: string;
  certificateNumber: string;
  courseId: string;
  courseTitle: string;
  learnerName: string;
  lessonCount: number;
  issuedAt: string;
};

/** POST /api/courses/:courseId/certificate — idempotent issue or fetch. */
export async function generateCourseCertificate(courseId: string) {
  const response = await api.post<{ data: Certificate }>(
    `/api/courses/${courseId}/certificate`,
  );
  return response.data.data;
}

/** GET /api/certificates/:certificateNumber — the caller's own certificate. */
export async function fetchCertificate(
  certificateNumber: string,
  signal?: AbortSignal,
) {
  const response = await api.get<{ data: Certificate }>(
    `/api/certificates/${encodeURIComponent(certificateNumber)}`,
    { signal },
  );
  return response.data.data;
}

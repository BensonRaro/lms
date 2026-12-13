import type { Types } from "mongoose";

/** Plain shape returned by `.lean()` for the certificate collection. */
export type LeanCertificate = {
  _id: Types.ObjectId;
  userId: string;
  courseId: Types.ObjectId;
  certificateNumber: string;
  learnerName: string;
  courseTitle: string;
  lessonCount: number;
  issuedAt: Date;
  createdAt: Date;
  updatedAt: Date;
};

/** A completed course certificate, safe to return to its owner. */
export type CertificateDTO = {
  id: string;
  certificateNumber: string;
  courseId: string;
  courseTitle: string;
  learnerName: string;
  lessonCount: number;
  issuedAt: string;
};

export function toCertificateDTO(doc: LeanCertificate): CertificateDTO {
  return {
    id: String(doc._id),
    certificateNumber: doc.certificateNumber,
    courseId: String(doc.courseId),
    courseTitle: doc.courseTitle,
    learnerName: doc.learnerName,
    lessonCount: doc.lessonCount,
    issuedAt: doc.issuedAt.toISOString(),
  };
}

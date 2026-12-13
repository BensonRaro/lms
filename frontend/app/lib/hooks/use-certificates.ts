import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchCertificate,
  generateCourseCertificate,
} from "@/lib/api/certificates";
import type { LearnerCourse } from "@/lib/api/learning";
import { certificateKeys, learningKeys } from "@/lib/query/keys";

/** One certificate by its printed number; private to the signed-in learner. */
export function useCertificate(certificateNumber: string) {
  return useQuery({
    queryKey: certificateKeys.detail(certificateNumber),
    queryFn: ({ signal }) => fetchCertificate(certificateNumber, signal),
    enabled: certificateNumber.length > 0,
  });
}

/**
 * Issues (or returns) the certificate for a completed course and merges it
 * into the cached course so the completion card switches to "View certificate".
 */
export function useGenerateCertificate(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => generateCourseCertificate(courseId),
    onSuccess: (certificate) => {
      queryClient.setQueryData<LearnerCourse>(
        learningKeys.course(courseId),
        (course) => (course ? { ...course, certificate } : course),
      );
      queryClient.setQueryData(
        certificateKeys.detail(certificate.certificateNumber),
        certificate,
      );
    },
  });
}

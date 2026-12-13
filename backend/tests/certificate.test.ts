import { describe, expect, test } from "bun:test";
import {
  CERTIFICATE_NUMBER_PATTERN,
  generateCertificateNumber,
  isCertificateNumber,
} from "../src/lib/certificate-number.js";
import { isCourseComplete } from "../src/lib/learning-progress.js";

describe("generateCertificateNumber", () => {
  test("uses the issue year and an unambiguous printed format", () => {
    const number = generateCertificateNumber(
      new Date("2026-07-04T00:00:00Z"),
    );

    expect(number.startsWith("LUM-2026-")).toBe(true);
    expect(CERTIFICATE_NUMBER_PATTERN.test(number)).toBe(true);
    expect(number.slice(-8)).not.toMatch(/[IO01]/);
  });

  test("never generates the same number twice in a large batch", () => {
    const numbers = new Set(
      Array.from({ length: 2_000 }, () => generateCertificateNumber()),
    );

    expect(numbers.size).toBe(2_000);
  });
});

describe("isCertificateNumber", () => {
  test("accepts the generated shape", () => {
    expect(isCertificateNumber("LUM-2026-7K3QM9XZ")).toBe(true);
  });

  test("rejects malformed, lowercase and ambiguous values", () => {
    for (const value of [
      "LUM-26-7K3QM9XZ",
      "lum-2026-7K3QM9XZ",
      "LUM-2026-7K3QM9XI",
      "LUM-2026-7K3QM9X0",
      "LUM-2026-7K3QM9X",
      "",
    ]) {
      expect(isCertificateNumber(value)).toBe(false);
    }
  });
});

describe("isCourseComplete", () => {
  test("requires at least one lesson and all of them complete", () => {
    expect(isCourseComplete(0, 0)).toBe(false);
    expect(isCourseComplete(3, 2)).toBe(false);
    expect(isCourseComplete(3, 3)).toBe(true);
    expect(isCourseComplete(3, 4)).toBe(true);
  });
});

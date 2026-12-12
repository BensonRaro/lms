import { describe, expect, test } from "bun:test";
import { cloudinaryUrlSignature } from "../src/lib/cloudinary/signature.js";

describe("cloudinaryUrlSignature", () => {
  test("matches Cloudinary's documented signing example", () => {
    // https://cloudinary.com/documentation/delivery_url_signatures
    expect(
      cloudinaryUrlSignature(
        "c_fill,w_300,h_250/e_grayscale/sample-authenticated.png",
        "abcd",
      ),
    ).toBe("iDy_JeBq");
  });

  test("changes when the signed path changes", () => {
    expect(
      cloudinaryUrlSignature("v1/lms/lesson-videos/u/a.mp4", "secret"),
    ).not.toBe(cloudinaryUrlSignature("v2/lms/lesson-videos/u/a.mp4", "secret"));
  });
});

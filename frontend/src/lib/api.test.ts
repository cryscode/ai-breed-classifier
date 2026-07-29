import { describe, expect, it } from "vitest";

import { MAX_UPLOAD_BYTES, validateImageFile } from "./api";

function fakeFile(size: number, type = "image/jpeg"): File {
  const file = new File([new Uint8Array(1)], "pet.jpg", { type });
  // Force the reported size without allocating huge buffers.
  Object.defineProperty(file, "size", { value: size });
  return file;
}

describe("validateImageFile", () => {
  it("accepts a normal image", () => {
    expect(validateImageFile(fakeFile(500_000))).toBeNull();
  });

  it("rejects empty files", () => {
    expect(validateImageFile(fakeFile(0))).toMatch(/empty/i);
  });

  it("rejects oversized files", () => {
    expect(validateImageFile(fakeFile(MAX_UPLOAD_BYTES + 1))).toMatch(/too large/i);
  });

  it("rejects non-image types", () => {
    expect(validateImageFile(fakeFile(1000, "application/pdf"))).toMatch(/image/i);
  });

  it("allows empty MIME type (e.g. some HEIC uploads)", () => {
    expect(validateImageFile(fakeFile(1000, ""))).toBeNull();
  });
});

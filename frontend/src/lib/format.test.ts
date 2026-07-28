import { describe, expect, it } from "vitest";

import { formatConfidence, formatConfidencePrecise, speciesEmoji, speciesLabel, timeAgo } from "./format";

describe("format helpers", () => {
  it("formats confidence as a whole percent", () => {
    expect(formatConfidence(0.911)).toBe("91%");
    expect(formatConfidence(0)).toBe("0%");
    expect(formatConfidence(1)).toBe("100%");
  });

  it("formats confidence with one decimal", () => {
    expect(formatConfidencePrecise(0.9114)).toBe("91.1%");
  });

  it("maps species to labels and emoji", () => {
    expect(speciesLabel("dog")).toBe("Dog");
    expect(speciesLabel("cat")).toBe("Cat");
    expect(speciesEmoji("dog")).toBe("🐶");
    expect(speciesEmoji("cat")).toBe("🐱");
  });

  it("renders friendly relative times", () => {
    expect(timeAgo(Date.now())).toBe("just now");
    expect(timeAgo(Date.now() - 60 * 60 * 1000)).toBe("1 hour ago");
    expect(timeAgo(Date.now() - 3 * 24 * 60 * 60 * 1000)).toBe("3 days ago");
  });
});

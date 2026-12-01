import { describe, it, expect } from "vitest";
import { SPEC, fileProblems, slugify, storagePath } from "../content-files";

describe("fileProblems", () => {
  it("accepts a file of the right shape", () => {
    expect(fileProblems({ width: 1920, height: 1080, type: "image/jpeg" }, SPEC.posterDesktop)).toEqual([]);
    expect(fileProblems({ width: 1080, height: 1920, duration: 12, type: "video/mp4" }, SPEC.heroPhone)).toEqual([]);
    expect(fileProblems({ width: 1920, height: 400, type: "image/webp" }, SPEC.bannerDesktop)).toEqual([]);
  });
  it("warns about wrong proportions", () => {
    expect(fileProblems({ width: 1080, height: 1920, type: "image/jpeg" }, SPEC.heroDesktop)[0]).toMatch(/1920×1080/);
  });
  it("warns about a long or non-mp4 video", () => {
    expect(fileProblems({ width: 1920, height: 1080, duration: 45, type: "video/mp4" }, SPEC.heroDesktop)[0]).toMatch(/не больше 30/);
    expect(fileProblems({ width: 1920, height: 1080, duration: 10, type: "video/webm" }, SPEC.heroDesktop)[0]).toMatch(/MP4/);
  });
  it("unknown size (unreadable file) gives no ratio warning", () => {
    expect(fileProblems({ width: 0, height: 0, type: "image/png" }, SPEC.story)).toEqual([]);
  });
});

describe("names", () => {
  it("slugify makes a url-safe slug", () => {
    expect(slugify("Sunset on the Water: 2026!")).toBe("sunset-on-the-water-2026");
    expect(slugify("  --  ")).toBe("");
  });
  it("storagePath keeps only safe characters", () => {
    expect(storagePath("hero", "my file (1).mp4", 5)).toBe("hero/5-my_file__1_.mp4");
  });
});

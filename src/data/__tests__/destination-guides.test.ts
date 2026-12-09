import { describe, it, expect } from "vitest";
import { destinationGuides } from "../destination-guides";

describe("destination guide text (IY-3000)", () => {
  it("covers the four destinations", () => {
    expect(Object.keys(destinationGuides).sort()).toEqual([
      "ain-dubai",
      "dubai-marina",
      "palm-jumeirah",
      "world-islands",
    ]);
    for (const sections of Object.values(destinationGuides)) {
      expect(sections.length).toBeGreaterThan(0);
      for (const s of sections) expect(s.paragraphs.length).toBeGreaterThan(0);
    }
  });
});

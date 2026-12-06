import { describe, it, expect } from "vitest";
import { destinationLines } from "../destination-guides";

const SEND = "Send us your date and the number of guests, and";

const expected: Record<string, { about: string; book: string }> = {
  "ain-dubai": {
    about:
      "The wheel is 250 meters tall, and the run from Dubai Harbour takes 5 to 10 minutes.",
    book: `${SEND} say whether you want the wheel by daylight or after dark.`,
  },
  "dubai-marina": {
    about: "From Dubai Harbour it is 10 to 20 minutes to the marina canal.",
    book: `${SEND} say whether you want a short run or dinner ashore.`,
  },
  "palm-jumeirah": {
    about: "Allow 15 to 30 minutes from Dubai Harbour to reach the Palm.",
    book: `${SEND} say how many hours you want on the water.`,
  },
  "world-islands": {
    about: "Plan on 45 to 60 minutes each way from Dubai Harbour.",
    book: `${SEND} tell us what you want to do at the islands.`,
  },
};

describe("destinationLines (IY-3031)", () => {
  for (const [slug, text] of Object.entries(expected)) {
    it(`${slug}: about and book match the replacement file`, () => {
      expect(destinationLines?.[slug]?.about).toBe(text.about);
      expect(destinationLines?.[slug]?.book).toBe(text.book);
    });
  }

  it("world-islands has no swimming/landing sentence", () => {
    const b = destinationLines?.["world-islands"]?.book ?? "";
    expect(b).not.toMatch(/swimming|landing/i);
    expect(b).not.toContain("купания");
  });
});

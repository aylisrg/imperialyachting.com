import { describe, it, expect } from "vitest";
import { buildHomeFAQ, buildYachtFAQ, fleetFAQ } from "../faq";

const SAMPLE_YACHT = {
  name: "Monte Carlo 6",
  capacity: 18,
  length: { feet: 60 },
  builder: "Beneteau",
  cabins: 3,
  minHoursWeekday: 2,
  minHoursWeekend: 4,
};

describe("buildYachtFAQ", () => {
  it("returns 6 FAQ items", () => {
    const items = buildYachtFAQ(SAMPLE_YACHT);
    expect(items).toHaveLength(6);
  });

  it("every item has a question and answer", () => {
    const items = buildYachtFAQ(SAMPLE_YACHT);
    for (const item of items) {
      expect(item.question).toBeTruthy();
      expect(item.answer).toBeTruthy();
    }
  });

  it("mentions the yacht name and capacity in the capacity question", () => {
    const [capacityItem] = buildYachtFAQ(SAMPLE_YACHT);
    expect(capacityItem.question).toContain(SAMPLE_YACHT.name);
    expect(capacityItem.answer).toContain(String(SAMPLE_YACHT.capacity));
    expect(capacityItem.answer).toContain(String(SAMPLE_YACHT.length.feet));
    expect(capacityItem.answer).toContain(SAMPLE_YACHT.builder);
  });

  it("mentions the minimum hours in the duration question", () => {
    const items = buildYachtFAQ(SAMPLE_YACHT);
    const durationItem = items[1];
    expect(durationItem.answer).toContain("2 hour");
    expect(durationItem.answer).toContain("4 hours");
  });

  it("falls back to default minimum hours when not provided", () => {
    const rest = { ...SAMPLE_YACHT };
    delete (rest as Partial<typeof SAMPLE_YACHT>).minHoursWeekday;
    delete (rest as Partial<typeof SAMPLE_YACHT>).minHoursWeekend;
    const items = buildYachtFAQ(rest);
    expect(items[1].answer).toContain("2 hour");
    expect(items[1].answer).toContain("4 hours");
  });

  it("mentions Dubai Harbour in the departure question", () => {
    const items = buildYachtFAQ(SAMPLE_YACHT);
    const departureItem = items[3];
    expect(departureItem.answer).toContain("Dubai Harbour");
  });

  it("appends two items from fleetFAQ", () => {
    const items = buildYachtFAQ(SAMPLE_YACHT);
    expect(items[4]).toEqual(fleetFAQ[1]);
    expect(items[5]).toEqual(fleetFAQ[2]);
  });

  it("omits cabins language when cabins is not provided", () => {
    const rest = { ...SAMPLE_YACHT };
    delete (rest as Partial<typeof SAMPLE_YACHT>).cabins;
    const [capacityItem] = buildYachtFAQ(rest);
    expect(capacityItem.answer).not.toContain("cabin");
  });
});

describe("buildHomeFAQ prices follow the yacht records (IY-2074)", () => {
  const season = (hourly: number | null, daily: number | null) => ({
    season: "Regular",
    period: "",
    hourly,
    daily,
    weekly: null,
    monthly: null,
  });
  const fleet = [
    { slug: "vd-40", name: "Van Dutch 40", pricing: [season(1000, 13000)] },
    { slug: "monte-carlo-6", name: "Moneta", pricing: [season(2000, 18000)] },
    { slug: "evo4", name: "Evo 43", pricing: [season(null, 15000)] },
    { slug: "maybach", name: "Maybach", pricing: [season(1500, null)] },
  ];
  const answer = (items: { question: string; answer: string }[], word: string) =>
    items.find((item) => item.question.includes(word))!.answer;

  it("lists each yacht with exactly the rates it has", () => {
    const cost = answer(buildHomeFAQ(fleet), "cost of renting");
    expect(cost).toContain("Van Dutch 40 — AED 1,000 per hour or AED 13,000 per day;");
    expect(cost).toContain("Moneta (Monte Carlo 6) — AED 2,000 per hour or AED 18,000 per day;");
    expect(cost).toContain("Evo 43 — AED 15,000 per day;");
    expect(cost).toContain("Maybach — AED 1,500 per hour.");
    expect(cost).toContain("from AED 13,000 to AED 18,000 per day");
  });

  it("takes the birthday price from the lowest hourly rate", () => {
    expect(answer(buildHomeFAQ(fleet), "birthday")).toContain(
      "start from AED 1,000 per hour (Van Dutch 40)"
    );
  });

  it("follows a changed rate and marks differing seasons with from", () => {
    const changed = [{ ...fleet[0], pricing: [season(1200, 14000), season(1400, 16000)] }];
    expect(answer(buildHomeFAQ(changed), "cost of renting")).toContain(
      "Van Dutch 40 — from AED 1,200 per hour or from AED 14,000 per day."
    );
  });

  it("states no price at all when the fleet is unavailable", () => {
    const text = buildHomeFAQ([]).map((item) => item.answer).join(" ");
    expect(text).not.toMatch(/AED \d/);
  });
});

describe("buildYachtFAQ names only the rate types a yacht has (IY-2074)", () => {
  const answer = (hourly: number | null, daily: number | null) =>
    buildYachtFAQ({
      name: "Test",
      capacity: 10,
      length: { feet: 40 },
      builder: "B",
      pricing: [{ hourly, daily }],
    })[2].answer;

  it("both", () => {
    expect(answer(1000, 13000)).toContain("an hourly (or daily, for longer bookings) rate");
  });

  it("daily only, as Evo 43", () => {
    expect(answer(null, 15000)).toContain("based on a daily rate");
    expect(answer(null, 15000)).not.toContain("hourly");
  });

  it("hourly only, as Maybach", () => {
    expect(answer(1500, null)).toContain("based on an hourly rate");
    expect(answer(1500, null)).not.toContain("daily");
  });
});

import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import HomePage from "../page";

const slots = vi.hoisted(() => ({ hero: [] as Record<string, unknown>[] }));

vi.mock("next/font/google", () => ({
  Cormorant_Garamond: () => ({ variable: "font-cormorant" }),
}));
vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("@/components/home/HomeChrome", () => ({ HomeChrome: () => null }));
vi.mock("@/components/home/HomeMotion", () => ({ HomeMotion: () => null }));
vi.mock("@/components/home/HomeVideo", () => ({ HomeVideo: () => null }));
vi.mock("@/components/content/HeroSlotMedia", () => ({ HeroSlotMedia: () => null }));
vi.mock("@/lib/content-db", () => ({ fetchSlots: async (place: string) => (place === "hero" ? slots.hero : []) }));
vi.mock("@/lib/youtube", () => ({ fetchYouTubeVideos: async () => [] }));
vi.mock("@/components/sections/FAQSection", () => ({ FAQSection: () => null }));

async function meta() {
  const { container } = render(await HomePage());
  return [...container.querySelectorAll(".hero .meta span")].map((s) => s.textContent?.replace(/ /g, " "));
}

const upload = (caption: string) => [{ id: "1", file_url: "/x.mp4", caption }];

describe("Home first screen note (IY-2586)", () => {
  it("keeps the built-in note under the built-in clip", async () => {
    slots.hero = [];
    expect(await meta()).toEqual(["Van Dutch 40  /  at speed", "Dubai Harbour", "Scroll"]);
  });

  it("takes the note from the uploaded clip's caption", async () => {
    slots.hero = upload("  Evo 43 under way  ");
    expect(await meta()).toEqual(["Evo 43 under way", "Dubai Harbour", "Scroll"]);
  });

  it("shows no note for an uploaded clip without a caption, keeping the other two in place", async () => {
    slots.hero = upload("");
    expect(await meta()).toEqual(["", "Dubai Harbour", "Scroll"]);
  });
});

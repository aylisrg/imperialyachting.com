import { describe, it, expect } from "vitest";
import type { ContentSlotRow } from "@/lib/supabase/types";
import type { BlogPost } from "@/data/posts";
import {
  dubaiToday, isSlotVisible, selectSlots, pickFirst, safeLink, parseBody, readingMinutes, dbPostToBlogPost, mergePosts,
} from "../content-slots";

function slot(over: Partial<ContentSlotRow> = {}): ContentSlotRow {
  return {
    id: "1", place: "story", file_url: "https://x/a.jpg", file_mobile_url: null, poster_url: null, poster_mobile_url: null,
    media_type: "image", link_url: null, caption: "A", source_label: null, show_from: null, show_to: null,
    sort_order: 0, active: true, created_at: "2026-12-01T00:00:00Z", updated_at: "2026-12-01T00:00:00Z", ...over,
  };
}

// 2026-12-01 21:00 UTC is already 2026-12-02 01:00 in Dubai (UTC+4)
const NOW = new Date("2026-12-01T21:00:00Z");

describe("dubaiToday", () => {
  it("uses the Dubai day, not UTC", () => {
    expect(dubaiToday(NOW)).toBe("2026-12-02");
    expect(dubaiToday(new Date("2026-12-01T12:00:00Z"))).toBe("2026-12-01");
  });
});

describe("isSlotVisible", () => {
  it("hides an inactive slot", () => expect(isSlotVisible(slot({ active: false }), NOW)).toBe(false));
  it("shows a slot without dates", () => expect(isSlotVisible(slot(), NOW)).toBe(true));
  it("hides before show_from and shows on it", () => {
    expect(isSlotVisible(slot({ show_from: "2026-12-03" }), NOW)).toBe(false);
    expect(isSlotVisible(slot({ show_from: "2026-12-02" }), NOW)).toBe(true);
  });
  it("shows on show_to (inclusive) and hides the day after", () => {
    expect(isSlotVisible(slot({ show_to: "2026-12-02" }), NOW)).toBe(true);
    expect(isSlotVisible(slot({ show_to: "2026-12-01" }), NOW)).toBe(false);
  });
  it("an open side means no limit", () => {
    expect(isSlotVisible(slot({ show_from: "2026-01-01", show_to: null }), NOW)).toBe(true);
    expect(isSlotVisible(slot({ show_from: null, show_to: "2026-12-31" }), NOW)).toBe(true);
  });
});

describe("selectSlots", () => {
  const rows = [
    slot({ id: "b", sort_order: 20 }),
    slot({ id: "a", sort_order: 10 }),
    slot({ id: "old", sort_order: 1, show_to: "2026-11-01" }),
    slot({ id: "off", sort_order: 2, active: false }),
    slot({ id: "other", place: "banner", sort_order: 0 }),
    slot({ id: "nofile", sort_order: 3, file_url: " " }),
    slot({ id: "a2", sort_order: 10, created_at: "2026-12-01T10:00:00Z" }),
  ];
  it("keeps one place, drops hidden and fileless rows, orders by sort_order then newest", () => {
    expect(selectSlots(rows, "story", NOW).map((r) => r.id)).toEqual(["a2", "a", "b"]);
  });
  it("respects the limit", () => expect(selectSlots(rows, "story", NOW, 2)).toHaveLength(2));
  it("an empty place gives an empty list, so the page keeps its fallback", () => {
    expect(selectSlots(rows, "hero", NOW)).toEqual([]);
    expect(pickFirst(rows, "hero", NOW)).toBeNull();
    expect(pickFirst([], "banner", NOW)).toBeNull();
  });
  it("pickFirst returns the first visible one", () => expect(pickFirst(rows, "story", NOW)?.id).toBe("a2"));
  it("an expired banner disappears by itself", () => {
    expect(pickFirst([slot({ place: "banner", show_to: "2026-12-01" })], "banner", NOW)).toBeNull();
  });
});

describe("safeLink", () => {
  it("allows https, http and site paths", () => {
    expect(safeLink("https://t.me/imperial/12")).toBe("https://t.me/imperial/12");
    expect(safeLink("/fleet")).toBe("/fleet");
  });
  it("drops javascript:, data:, protocol-relative and empty", () => {
    expect(safeLink("javascript:alert(1)")).toBeNull();
    expect(safeLink("data:text/html,x")).toBeNull();
    expect(safeLink("//evil.com")).toBeNull();
    expect(safeLink("  ")).toBeNull();
    expect(safeLink(null)).toBeNull();
  });
});

describe("blog body", () => {
  it("splits into sections, paragraphs and bullets", () => {
    const s = parseBody("Intro line one\nstill the intro\n\n## Prices\n\nFirst para.\n\n- one\n- two\n\n## End\nText right under heading");
    expect(s).toEqual([
      { heading: "", paragraphs: ["Intro line one still the intro"] },
      { heading: "Prices", paragraphs: ["First para."], bullets: ["one", "two"] },
      { heading: "End", paragraphs: ["Text right under heading"] },
    ]);
  });
  it("an empty body has no sections", () => expect(parseBody("  \n\n ")).toEqual([]));
  it("reading time is at least a minute", () => {
    expect(readingMinutes("a b c")).toBe(1);
    expect(readingMinutes(Array(600).fill("w").join(" "))).toBe(3);
  });
});

describe("posts from the database", () => {
  const row = {
    id: "1", slug: "new-one", title: "New one", description: "d", body: "Hello", category: "Journal", author: "Team",
    cover_url: "https://x/c.jpg", telegram_url: "https://t.me/iy/5", published_at: "2026-12-01T08:00:00Z", active: true,
    created_at: "2026-12-01T08:00:00Z", updated_at: "2026-12-01T09:00:00Z",
  };
  it("maps a row, keeps the cover and a valid Telegram link", () => {
    const p = dbPostToBlogPost(row);
    expect(p.coverImage).toBe("https://x/c.jpg");
    expect(p.telegramUrl).toBe("https://t.me/iy/5");
    expect(p.dateModified).toBe("2026-12-01T09:00:00Z");
  });
  it("no link or an unsafe link means no button", () => {
    expect(dbPostToBlogPost({ ...row, telegram_url: null }).telegramUrl).toBeUndefined();
    expect(dbPostToBlogPost({ ...row, telegram_url: "javascript:x" }).telegramUrl).toBeUndefined();
  });
  it("merge keeps the base posts, adds new ones, the database wins on the same slug, newest first", () => {
    const old = { slug: "old", title: "Old", datePublished: "2026-08-03T08:00:00.000Z" } as BlogPost;
    const dup = { ...old, title: "Old (edited)", datePublished: "2026-08-03T08:00:00.000Z" } as BlogPost;
    const neu = dbPostToBlogPost(row);
    const out = mergePosts([old], [neu, dup]);
    expect(out.map((p) => p.slug)).toEqual(["new-one", "old"]);
    expect(out[1].title).toBe("Old (edited)");
    expect(mergePosts([old], [])).toEqual([old]);
  });
});

import type { BlogPost, BlogPostSection } from "@/data/posts";
import type { YouTubeVideo } from "@/lib/youtube";
import type { BlogPostRow, ContentSlotRow } from "@/lib/supabase/types";

/**
 * IY-2586: content places the marketer fills from /admin/content.
 * Everything here is pure (no I/O) so the selection rules can be unit-tested;
 * the reads live in content-db.ts.
 */

export type SlotPlace = ContentSlotRow["place"];

export const SLOT_PLACES: readonly SlotPlace[] = ["hero", "banner", "story", "social"];

/** Stories: caption under the circle. */
export const STORY_CAPTION_MAX = 12;
/** "From social": how many tiles the block shows. */
export const SOCIAL_TILES_MAX = 6;

/** Today in Dubai as YYYY-MM-DD: show-from / show-to are Dubai days, inclusive. */
export function dubaiToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dubai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** Active, and today (Dubai) lies in [show_from, show_to]; an empty side is open. */
export function isSlotVisible(
  slot: Pick<ContentSlotRow, "active" | "show_from" | "show_to">,
  now: Date = new Date(),
): boolean {
  if (!slot.active) return false;
  const today = dubaiToday(now);
  if (slot.show_from && slot.show_from > today) return false;
  if (slot.show_to && slot.show_to < today) return false;
  return true;
}

/** Visible slots of one place: by sort_order, ties — newest first. Without a file there is nothing to show. */
export function selectSlots(
  rows: readonly ContentSlotRow[],
  place: SlotPlace,
  now: Date = new Date(),
  limit?: number,
): ContentSlotRow[] {
  const list = rows
    .filter((r) => r.place === place && r.file_url?.trim() && isSlotVisible(r, now))
    .sort((a, b) => a.sort_order - b.sort_order || b.created_at.localeCompare(a.created_at));
  return limit ? list.slice(0, limit) : list;
}

/** The hero and the banner are one each: the first visible one, or null (the page keeps its built-in content). */
export function pickFirst(rows: readonly ContentSlotRow[], place: SlotPlace, now: Date = new Date()): ContentSlotRow | null {
  return selectSlots(rows, place, now, 1)[0] ?? null;
}

/** Only http(s) links and site paths reach an href; anything else (javascript:, data:) is dropped. */
export function safeLink(url: string | null | undefined): string | null {
  const v = url?.trim();
  if (!v) return null;
  if (v.startsWith("/") && !v.startsWith("//")) return v;
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

export function isExternal(url: string): boolean {
  return /^https?:/i.test(url);
}

// ── Blog ─────────────────────────────────────────────────────

/** Body text of a DB article → the sections the article page already renders. */
export function parseBody(body: string): BlogPostSection[] {
  const sections: BlogPostSection[] = [];
  let cur: BlogPostSection | null = null;
  const open = (heading: string) => {
    cur = { heading, paragraphs: [] };
    sections.push(cur);
    return cur;
  };
  for (const block of body.replace(/\r\n/g, "\n").split(/\n{2,}/)) {
    const text = block.trim();
    if (!text) continue;
    const h = text.match(/^##\s+(.+?)(?:\n([\s\S]*))?$/);
    if (h) {
      const s = open(h[1].trim());
      const rest = h[2]?.trim();
      if (rest) pushBlock(s, rest);
      continue;
    }
    pushBlock(cur ?? open(""), text);
  }
  return sections;
}

function pushBlock(section: BlogPostSection, text: string) {
  const lines = text.split("\n").map((l) => l.trim());
  if (lines.every((l) => /^[-*]\s+/.test(l))) {
    section.bullets = [...(section.bullets ?? []), ...lines.map((l) => l.replace(/^[-*]\s+/, ""))];
  } else {
    section.paragraphs.push(lines.join(" "));
  }
}

export function readingMinutes(body: string): number {
  const words = body.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function dbPostToBlogPost(row: BlogPostRow): BlogPost {
  return {
    slug: row.slug,
    title: row.title,
    description: row.description,
    datePublished: row.published_at,
    dateModified: row.updated_at || row.published_at,
    author: row.author,
    category: row.category,
    readingMinutes: readingMinutes(row.body),
    coverImage: row.cover_url || undefined,
    telegramUrl: safeLink(row.telegram_url) ?? undefined,
    sections: parseBody(row.body),
  };
}

/** Articles from the base (src/data/posts.ts) plus those from the admin; same slug — the admin one wins. Newest first. */
export function mergePosts(base: readonly BlogPost[], fromDb: readonly BlogPost[]): BlogPost[] {
  const bySlug = new Map<string, BlogPost>();
  for (const p of base) bySlug.set(p.slug, p);
  for (const p of fromDb) bySlug.set(p.slug, p);
  return [...bySlug.values()].sort((a, b) => b.datePublished.localeCompare(a.datePublished));
}

// ── "From social": manual tiles + YouTube Imperial Wave ───────

/** As in the mockup tile: source on the first line, channel on the second (one line each at 1440). */
export const YOUTUBE_SOURCE_LABEL = "YouTube";
export const YOUTUBE_CHANNEL = "Imperial Wave";

/** Video id from a watch / youtu.be / shorts / embed link; null for anything else. */
export function youtubeId(url: string | null | undefined): string | null {
  const v = url?.trim();
  if (!v) return null;
  try {
    const u = new URL(v);
    const host = u.hostname.replace(/^(www|m)\./, "");
    if (host === "youtu.be") return u.pathname.split("/")[1] || null;
    if (host === "youtube.com") {
      const w = u.searchParams.get("v");
      if (w) return w;
      const m = u.pathname.match(/^\/(?:shorts|embed|live)\/([^/?]+)/);
      return m ? m[1] : null;
    }
  } catch {
    // not a url
  }
  return null;
}

/**
 * The tiles of the block: manual ones first in their own order, then the latest YouTube videos
 * (skipping those already given as manual tiles), at most `max` in all. No videos — manual only.
 */
export function mergeSocialTiles(
  manual: readonly ContentSlotRow[],
  videos: readonly YouTubeVideo[],
  max: number = SOCIAL_TILES_MAX,
): ContentSlotRow[] {
  const out = manual.slice(0, max);
  const have = new Set(out.map((t) => youtubeId(t.link_url)).filter((x): x is string => !!x));
  for (const v of videos) {
    if (out.length >= max) break;
    if (!v.id || have.has(v.id)) continue;
    have.add(v.id);
    out.push({
      id: `yt-${v.id}`,
      place: "social",
      file_url: v.thumbnailHq || v.thumbnail,
      file_mobile_url: null,
      // запасная обложка: у части роликов нет maxresdefault (IY-2586, Дизайнер)
      poster_url: v.id ? `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg` : v.thumbnail || null,
      poster_mobile_url: null,
      media_type: "video",
      link_url: v.url,
      caption: YOUTUBE_CHANNEL,
      source_label: YOUTUBE_SOURCE_LABEL,
      show_from: null,
      show_to: null,
      sort_order: 1000 + out.length,
      active: true,
      created_at: v.published,
      updated_at: v.published,
    });
  }
  return out;
}

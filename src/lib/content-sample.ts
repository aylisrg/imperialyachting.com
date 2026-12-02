import type { BlogPost } from "@/data/posts";
import type { ContentSlotRow } from "@/lib/supabase/types";

/** Sample rows for /admin/content/preview: the designer's mockup content (no database needed). */
const base = {
  file_mobile_url: null,
  poster_url: null,
  poster_mobile_url: null,
  media_type: "image" as const,
  link_url: "https://imperialyachting.com/fleet",
  source_label: null,
  show_from: null,
  show_to: null,
  active: true,
  created_at: "2026-12-01T00:00:00Z",
  updated_at: "2026-12-01T00:00:00Z",
};

const P = "/media/content-preview";

const story = (n: number, file: string, caption: string): ContentSlotRow => ({
  ...base, id: `sample-story-${n}`, place: "story", file_url: `${P}/${file}.jpg`, caption, sort_order: n,
});

export const SAMPLE_STORIES: ContentSlotRow[] = [
  story(1, "s1", "Charter"),
  story(2, "s2", "Brandwave"),
  story(3, "s3", "On set"),
  story(4, "s4", "At the helm"),
  story(5, "s5", "Sunset"),
  story(6, "s6", "Van Dutch 40"),
];

export const SAMPLE_BANNER: ContentSlotRow = {
  ...base,
  id: "sample-banner",
  place: "banner",
  file_url: `${P}/banner-desktop.jpg`,
  file_mobile_url: `${P}/banner-phone.jpg`,
  caption: "Sunset charters from Dubai Harbour",
  sort_order: 0,
};

const tile = (n: number, file: string, source: string, caption: string, video: boolean): ContentSlotRow => ({
  ...base, id: `sample-social-${n}`, place: "social", file_url: `${P}/${file}.jpg`, source_label: source, caption,
  media_type: video ? "video" : "image", sort_order: n * 10,
});

export const SAMPLE_SOCIAL: ContentSlotRow[] = [
  tile(1, "s3", "Instagram", "imperial.yachting.uae", true),
  tile(2, "s1", "Instagram", "imperial.yachting.uae", true),
  tile(3, "s2", "Instagram", "imperial.yachting.uae", false),
  tile(4, "s5", "Telegram", "Imperial Yachting", false),
  tile(5, "s7", "Telegram", "Imperial Yachting", true),
  tile(6, "s4", "YouTube", "Imperial Wave", true),
];

export const SAMPLE_POST: BlogPost = {
  slug: "sample",
  title: "Sunset on the water: a sample article",
  description: "A sample article that shows the cover and the Telegram button.",
  datePublished: "2026-12-01T08:00:00.000Z",
  dateModified: "2026-12-01T08:00:00.000Z",
  author: "Imperial Yachting Team",
  category: "Journal",
  readingMinutes: 2,
  coverImage: `${P}/s5.jpg`,
  telegramUrl: "https://t.me/imperial_yachting",
  sections: [
    { heading: "What this is", paragraphs: ["Text of an article added from the admin form. A blank line starts a new paragraph."] },
  ],
};

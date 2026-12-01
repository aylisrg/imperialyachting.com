import { describe, it, expect, vi, beforeEach } from "vitest";

const mockFrom = vi.fn();
vi.mock("@/lib/supabase/public", () => ({ createPublicSupabase: vi.fn(() => ({ from: mockFrom })) }));

import { createPublicSupabase } from "@/lib/supabase/public";
import { fetchSlots, fetchDbPosts, fetchAllPosts, fetchPostBySlug } from "../content-db";
import { posts } from "@/data/posts";

function chain(result: unknown) {
  const q: Record<string, unknown> = {};
  q.select = () => q;
  q.eq = () => q;
  q.lte = () => q;
  q.order = () => Promise.resolve(result);
  q.then = (res: (v: unknown) => unknown) => Promise.resolve(result).then(res);
  return q;
}

beforeEach(() => mockFrom.mockReset());

describe("content reads fail soft (tables not created yet)", () => {
  it("slots: a missing table gives no slots", async () => {
    mockFrom.mockReturnValue(chain({ data: null, error: { message: 'relation "content_slots" does not exist' } }));
    expect(await fetchSlots("hero")).toEqual([]);
  });
  it("slots: a thrown error gives no slots", async () => {
    vi.mocked(createPublicSupabase).mockImplementationOnce(() => { throw new Error("Supabase is not configured"); });
    expect(await fetchSlots("story")).toEqual([]);
  });
  it("posts: errors give only the built-in articles", async () => {
    mockFrom.mockReturnValue(chain({ data: null, error: { message: "boom" } }));
    expect(await fetchDbPosts()).toEqual([]);
    expect((await fetchAllPosts()).map((p) => p.slug).sort()).toEqual(posts.map((p) => p.slug).sort());
    expect(await fetchPostBySlug(posts[0].slug)).toBeDefined();
    expect(await fetchPostBySlug("no-such-post")).toBeUndefined();
  });
});

describe("content reads with rows", () => {
  it("slots: filters by date and order", async () => {
    const row = (id: string, o: number, to: string | null) => ({
      id, place: "story", file_url: "u", file_mobile_url: null, poster_url: null, poster_mobile_url: null, media_type: "image",
      link_url: null, caption: id, source_label: null, show_from: null, show_to: to, sort_order: o, active: true,
      created_at: "2026-12-01T00:00:00Z", updated_at: "2026-12-01T00:00:00Z",
    });
    mockFrom.mockReturnValue(chain({ data: [row("b", 2, null), row("a", 1, null), row("gone", 0, "2026-11-01")], error: null }));
    const out = await fetchSlots("story", undefined, new Date("2026-12-01T12:00:00Z"));
    expect(out.map((r) => r.id)).toEqual(["a", "b"]);
  });
  it("posts: a database article is added to the built-in ones", async () => {
    mockFrom.mockReturnValue(chain({
      data: [{ id: "1", slug: "from-admin", title: "T", description: "", body: "x", category: "Journal", author: "A", cover_url: null,
        telegram_url: null, published_at: "2026-12-01T00:00:00Z", active: true, created_at: "2026-12-01T00:00:00Z", updated_at: "2026-12-01T00:00:00Z" }],
      error: null,
    }));
    const all = await fetchAllPosts();
    expect(all).toHaveLength(posts.length + 1);
    expect(all[0].slug).toBe("from-admin");
  });
});

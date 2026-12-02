import { createPublicSupabase } from "@/lib/supabase/public";
import type { BlogPostRow, ContentSlotRow } from "@/lib/supabase/types";
import { posts as basePosts, type BlogPost } from "@/data/posts";
import { dbPostToBlogPost, mergePosts, selectSlots, type SlotPlace } from "@/lib/content-slots";

/**
 * IY-2586: reads of the content places. They never throw: no tables yet (the
 * migration is applied later), no env, a network error — every page then
 * renders its built-in content.
 */

/** All rows the public policy lets through; dates are checked again in selectSlots. */
export async function fetchSlots(place: SlotPlace, limit?: number, now: Date = new Date()): Promise<ContentSlotRow[]> {
  try {
    const { data, error } = await createPublicSupabase().from("content_slots").select("*").eq("place", place);
    if (error || !data) return [];
    return selectSlots(data as ContentSlotRow[], place, now, limit);
  } catch {
    return [];
  }
}

export async function fetchDbPosts(): Promise<BlogPost[]> {
  try {
    const { data, error } = await createPublicSupabase()
      .from("blog_posts")
      .select("*")
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false });
    if (error || !data) return [];
    return (data as BlogPostRow[]).filter((r) => r.active).map(dbPostToBlogPost);
  } catch {
    return [];
  }
}

/** Base articles + the ones from the admin. */
export async function fetchAllPosts(): Promise<BlogPost[]> {
  return mergePosts(basePosts, await fetchDbPosts());
}

export async function fetchPostBySlug(slug: string): Promise<BlogPost | undefined> {
  return (await fetchAllPosts()).find((p) => p.slug === slug);
}

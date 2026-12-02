-- ============================================================
-- IY-2586: places for marketing content, editable from /admin/content
--   1. content_slots — hero video, banner strip, stories, "from social" tiles
--   2. blog_posts    — articles added from the admin (src/data/posts.ts stays as the base)
--   3. storage bucket site-content — files uploaded from the admin
-- Additive only: no existing table is altered or dropped. Idempotent.
-- The site works without this migration (pages fall back to the built-in content).
-- ============================================================

-- ── 1. Content slots ─────────────────────────────────────────
create table if not exists public.content_slots (
  id uuid primary key default gen_random_uuid(),
  place text not null check (place in ('hero', 'banner', 'story', 'social')),
  -- hero: desktop video 16:9 (mp4) · banner: desktop image 1920x400
  -- story: the story file 9:16 (image or mp4) · social: tile cover 9:16
  file_url text not null,
  -- hero: phone video 9:16 · banner: phone image 1080x600 · story/social: not used
  file_mobile_url text,
  -- hero/story video: poster of the first frame (desktop / phone)
  poster_url text,
  poster_mobile_url text,
  media_type text not null default 'image' check (media_type in ('image', 'video')),
  link_url text,
  -- story: caption under the circle, up to 12 characters
  -- social: the account or post title · banner/hero: alt text
  caption text not null default '',
  -- social: "Instagram", "Telegram", "YouTube" ...
  source_label text,
  -- inclusive; empty = no limit on that side. Days are Dubai days.
  show_from date,
  show_to date,
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint content_slots_story_caption_len
    check (place <> 'story' or char_length(caption) <= 12),
  constraint content_slots_dates_order
    check (show_from is null or show_to is null or show_from <= show_to)
);

create index if not exists idx_content_slots_place on public.content_slots(place, sort_order);

drop trigger if exists on_content_slots_updated on public.content_slots;
create trigger on_content_slots_updated
  before update on public.content_slots
  for each row execute function public.handle_updated_at();

alter table public.content_slots enable row level security;

drop policy if exists "Public can read active content slots" on public.content_slots;
create policy "Public can read active content slots" on public.content_slots
  for select using (
    active
    and (show_from is null or show_from <= (now() at time zone 'Asia/Dubai')::date)
    and (show_to is null or show_to >= (now() at time zone 'Asia/Dubai')::date)
  );

-- Admin (the same role the other admin tables use)
drop policy if exists "Admins can manage content slots" on public.content_slots;
create policy "Admins can manage content slots" on public.content_slots
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ── 2. Blog posts ────────────────────────────────────────────
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text not null default '',            -- search snippet / lead
  -- body: blank line = new paragraph, "## " starts a section, "- " is a bullet
  body text not null default '',
  category text not null default 'Journal',
  author text not null default 'Imperial Yachting Team',
  cover_url text,                                   -- 16:9, 1920x1080
  telegram_url text,                                -- post in the IY Telegram channel; empty = no button
  published_at timestamptz not null default now(),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_blog_posts_published on public.blog_posts(published_at desc);

drop trigger if exists on_blog_posts_updated on public.blog_posts;
create trigger on_blog_posts_updated
  before update on public.blog_posts
  for each row execute function public.handle_updated_at();

alter table public.blog_posts enable row level security;

drop policy if exists "Public can read published blog posts" on public.blog_posts;
create policy "Public can read published blog posts" on public.blog_posts
  for select using (active and published_at <= now());

drop policy if exists "Admins can manage blog posts" on public.blog_posts;
create policy "Admins can manage blog posts" on public.blog_posts
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ── 3. Storage bucket for the files ──────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-content',
  'site-content',
  true,
  52428800, -- 50MB: hero and story videos
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4']
)
on conflict (id) do nothing;

drop policy if exists "Public can view site content files" on storage.objects;
create policy "Public can view site content files"
  on storage.objects for select
  using (bucket_id = 'site-content');

drop policy if exists "Admins can upload site content files" on storage.objects;
create policy "Admins can upload site content files"
  on storage.objects for insert
  with check (bucket_id = 'site-content' and auth.role() = 'authenticated');

drop policy if exists "Admins can update site content files" on storage.objects;
create policy "Admins can update site content files"
  on storage.objects for update
  using (bucket_id = 'site-content' and auth.role() = 'authenticated');

drop policy if exists "Admins can delete site content files" on storage.objects;
create policy "Admins can delete site content files"
  on storage.objects for delete
  using (bucket_id = 'site-content' and auth.role() = 'authenticated');

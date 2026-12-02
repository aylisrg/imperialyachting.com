"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Plus, Trash2, Edit, Save } from "lucide-react";
import { AdminHeader } from "../../components/AdminHeader";
import { ContentNav } from "../components/ContentNav";
import { FileField } from "../components/FileField";
import { createClient } from "@/lib/supabase/client";
import type { BlogPostRow } from "@/lib/supabase/types";
import { SPEC, slugify } from "@/lib/content-files";
import { safeLink } from "@/lib/content-slots";

const inputCls = "w-full px-3 py-2 rounded-lg bg-navy-900 border border-white/10 text-white text-sm focus:outline-none focus:ring-1 focus:ring-gold-500/50";

/** datetime-local value (browser time) <-> ISO */
const toLocal = (iso: string) => {
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

type Draft = Partial<BlogPostRow>;

export default function AdminBlog() {
  const [rows, setRows] = useState<BlogPostRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);

  const [tick, setTick] = useState(0);
  const load = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let live = true;
    void Promise.resolve(createClient().from("blog_posts").select("*").order("published_at", { ascending: false })).then(({ data, error: err }) => {
      if (!live) return;
      if (err) {
        setError(/does not exist|schema cache/i.test(err.message) ? "Таблица статей ещё не создана: нужна миграция 20261201_content_slots_and_blog.sql." : err.message);
        setRows([]);
      } else {
        setError("");
        setRows((data ?? []) as BlogPostRow[]);
      }
      setLoading(false);
    });
    return () => {
      live = false;
    };
  }, [tick]);

  const set = (patch: Draft) => setDraft((d) => (d ? { ...d, ...patch } : d));

  async function save() {
    if (!draft) return;
    if (!draft.title?.trim()) return setError("Нужен заголовок");
    if (!draft.slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(draft.slug)) return setError("Адрес статьи — латиницей, цифры и дефисы");
    if (draft.telegram_url?.trim() && !safeLink(draft.telegram_url)) return setError("Ссылка на пост Telegram — полный адрес https://t.me/…");
    setSaving(true);
    setError("");
    const body = {
      slug: draft.slug,
      title: draft.title.trim(),
      description: draft.description?.trim() ?? "",
      body: draft.body ?? "",
      category: draft.category?.trim() || "Journal",
      author: draft.author?.trim() || "Imperial Yachting Team",
      cover_url: draft.cover_url || null,
      telegram_url: draft.telegram_url?.trim() || null,
      published_at: draft.published_at ?? new Date().toISOString(),
      active: draft.active ?? true,
    };
    const supabase = createClient();
    const { error: err } = draft.id ? await supabase.from("blog_posts").update(body).eq("id", draft.id) : await supabase.from("blog_posts").insert(body);
    setSaving(false);
    if (err) return setError(/duplicate key/i.test(err.message) ? "Такой адрес статьи уже есть" : err.message);
    setDraft(null);
    load();
  }

  async function remove(r: BlogPostRow) {
    if (!confirm(`Удалить статью «${r.title}»? Адрес перестанет открываться.`)) return;
    const { error: err } = await createClient().from("blog_posts").delete().eq("id", r.id);
    if (err) setError(err.message);
    load();
  }

  return (
    <>
      <AdminHeader />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="font-heading text-3xl font-bold text-white mb-1">Контент · Блог</h1>
        <p className="text-white/50 mb-6">Новая статья появляется на /blog в течение 5 минут. Прежние статьи сайта остаются; статья с тем же адресом, что у прежней, заменяет её.</p>
        <ContentNav current="/admin/content/blog" />

        {error ? <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-300">{error}</div> : null}

        {draft ? (
          <div className="mb-8 p-6 rounded-xl bg-navy-800 border border-white/10 space-y-5">
            <h2 className="font-heading text-lg font-bold text-white">{draft.id ? "Правка статьи" : "Новая статья"}</h2>
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1">Заголовок *</label>
              <input
                className={inputCls}
                value={draft.title ?? ""}
                onChange={(e) => set({ title: e.target.value, ...(!slugTouched && !draft.id ? { slug: slugify(e.target.value) } : {}) })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1">Адрес: /blog/…</label>
              <input
                className={inputCls}
                value={draft.slug ?? ""}
                onChange={(e) => {
                  setSlugTouched(true);
                  set({ slug: e.target.value });
                }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1">Описание для поиска (1–2 предложения)</label>
              <textarea className={inputCls} rows={2} value={draft.description ?? ""} onChange={(e) => set({ description: e.target.value })} />
            </div>
            <FileField
              label="Обложка (16:9)"
              hint="JPG или WebP, 1920×1080. Тот же кадр идёт в пост Telegram и статью Дзена."
              accept="image"
              spec={SPEC.blogCover}
              folder="blog"
              value={draft.cover_url}
              onChange={(url) => set({ cover_url: url })}
            />
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1">Текст статьи</label>
              <textarea className={`${inputCls} font-mono`} rows={14} value={draft.body ?? ""} onChange={(e) => set({ body: e.target.value })} />
              <p className="text-xs text-white/35 mt-1">Пустая строка — новый абзац. Строка «## Заголовок» — новый раздел. Строки с «- » — список.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1">Ссылка на пост в Telegram-канале IY</label>
              <input className={inputCls} placeholder="https://t.me/…" value={draft.telegram_url ?? ""} onChange={(e) => set({ telegram_url: e.target.value })} />
              <p className="text-xs text-white/35 mt-1">Пусто — внизу статьи кнопки нет.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-white/70 mb-1">Дата публикации</label>
                <input
                  type="datetime-local"
                  className={inputCls}
                  value={draft.published_at ? toLocal(draft.published_at) : ""}
                  onChange={(e) => set({ published_at: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-1">Рубрика</label>
                <input className={inputCls} value={draft.category ?? "Journal"} onChange={(e) => set({ category: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-1">Автор</label>
                <input className={inputCls} value={draft.author ?? "Imperial Yachting Team"} onChange={(e) => set({ author: e.target.value })} />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-white/70">
              <input type="checkbox" checked={draft.active ?? true} onChange={(e) => set({ active: e.target.checked })} />
              Опубликована
            </label>
            <div className="flex gap-3">
              <button onClick={save} disabled={saving} className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-navy-950 font-heading font-semibold disabled:opacity-50">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Сохранить
              </button>
              <button onClick={() => setDraft(null)} className="px-5 py-2.5 rounded-lg border border-white/10 text-white/60 hover:text-white">Отмена</button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => {
              setSlugTouched(false);
              setDraft({ active: true, published_at: new Date().toISOString(), category: "Journal", author: "Imperial Yachting Team" });
            }}
            className="mb-6 flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-navy-950 font-heading font-semibold"
          >
            <Plus className="w-5 h-5" /> Новая статья
          </button>
        )}

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 text-gold-500 animate-spin" /></div>
        ) : rows.length === 0 ? (
          <p className="text-white/30 py-8 text-center bg-navy-800 rounded-xl border border-white/5">Статей из админки нет — на сайте только прежние.</p>
        ) : (
          <div className="space-y-3">
            {rows.map((r) => (
              <div key={r.id} className="flex items-center gap-4 p-4 bg-navy-800 rounded-xl border border-white/5">
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium truncate">{r.title}</p>
                  <p className="text-xs text-white/40 truncate">/blog/{r.slug} · {new Date(r.published_at).toLocaleDateString("ru-RU")}{r.telegram_url ? " · Telegram" : ""}</p>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-xs ${!r.active ? "text-white/40 bg-white/5" : new Date(r.published_at) > new Date() ? "text-amber-400 bg-amber-500/10" : "text-emerald-400 bg-emerald-500/10"}`}>
                  {!r.active ? "Черновик" : new Date(r.published_at) > new Date() ? "Отложена" : "На сайте"}
                </span>
                <button onClick={() => { setSlugTouched(true); setDraft({ ...r }); }} className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/5" aria-label="Править"><Edit className="w-4 h-4" /></button>
                <button onClick={() => remove(r)} className="p-2 rounded-lg text-white/50 hover:text-red-400 hover:bg-white/5" aria-label="Удалить"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

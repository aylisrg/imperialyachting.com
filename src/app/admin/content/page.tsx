"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Plus, Trash2, Edit, Save } from "lucide-react";
import { AdminHeader } from "../components/AdminHeader";
import { ContentNav } from "./components/ContentNav";
import { FileField } from "./components/FileField";
import { createClient } from "@/lib/supabase/client";
import type { ContentSlotRow } from "@/lib/supabase/types";
import { SPEC, type FileSpec } from "@/lib/content-files";
import { STORY_CAPTION_MAX, dubaiToday, isSlotVisible, type SlotPlace } from "@/lib/content-slots";

type FileKey = "file_url" | "file_mobile_url" | "poster_url" | "poster_mobile_url";

interface FileCfg {
  key: FileKey;
  label: string;
  accept: "image" | "video" | "both";
  spec: FileSpec;
  required?: boolean;
  hint?: string;
}

interface PlaceCfg {
  title: string;
  where: string;
  files: FileCfg[];
  link: boolean;
  captionLabel: string;
  captionMax?: number;
  captionRequired?: boolean;
  source?: boolean;
  /** social: checkbox "video" (play badge) */
  videoFlag?: boolean;
  defaultMediaType: "image" | "video";
}

const PLACES: Record<SlotPlace, PlaceCfg> = {
  hero: {
    title: "Первый экран",
    where: "Верх главной. Заголовок и кнопки остаются от сайта. Показывается первая по порядку запись; пусто — прежний ролик сайта.",
    files: [
      { key: "file_url", label: "Ролик для компьютера (16:9)", accept: "video", spec: SPEC.heroDesktop, required: true, hint: "MP4, 1920×1080, 5–30 с, без звука. Главное в кадре — справа, если слева текст." },
      { key: "file_mobile_url", label: "Ролик для телефона (9:16)", accept: "video", spec: SPEC.heroPhone, hint: "MP4, 1080×1920, 5–30 с. Главное держите в средней полосе — низ закрыт заголовком и кнопками. Пусто — на телефоне идёт ролик для компьютера." },
      { key: "poster_url", label: "Заставка для компьютера", accept: "image", spec: SPEC.posterDesktop, hint: "Первый кадр, 1920×1080. Видна, пока ролик грузится, и при «уменьшить движение»." },
      { key: "poster_mobile_url", label: "Заставка для телефона", accept: "image", spec: SPEC.posterPhone, hint: "Первый кадр, 1080×1920." },
    ],
    link: false,
    captionLabel: "Подпись внизу первого экрана, видна на сайте (она же описание для скринридера). Пусто — подписи нет",
    defaultMediaType: "video",
  },
  banner: {
    title: "Баннерная полоса",
    where: "Под первым экраном главной. Текст и оффер — в самой картинке. Срок вышел — полоса скрывается сама; пусто — полосы нет.",
    files: [
      { key: "file_url", label: "Картинка для компьютера", accept: "image", spec: SPEC.bannerDesktop, required: true, hint: "JPG или WebP, 1920×400" },
      { key: "file_mobile_url", label: "Картинка для телефона", accept: "image", spec: SPEC.bannerPhone, hint: "JPG или WebP, 1080×600. Пусто — на телефоне та же картинка." },
    ],
    link: true,
    captionLabel: "Описание картинки (для скринридера)",
    defaultMediaType: "image",
  },
  story: {
    title: "Сторис",
    where: "Кружки под первым экраном; по нажатию — на весь экран, листаются. Порядок — по числу «Порядок».",
    files: [
      { key: "file_url", label: "Файл сторис (9:16)", accept: "both", spec: SPEC.story, required: true, hint: "Картинка или MP4, 1080×1920, ролик до 30 с" },
      { key: "poster_url", label: "Картинка для кружка", accept: "image", spec: SPEC.story, hint: "Для ролика — кадр в кружок. Для картинки не нужна." },
    ],
    link: true,
    captionLabel: `Подпись под кружком (до ${STORY_CAPTION_MAX} знаков)`,
    captionMax: STORY_CAPTION_MAX,
    captionRequired: true,
    defaultMediaType: "image",
  },
  social: {
    title: "Из соцсетей",
    where: "Низ главной, перед подвалом. Показываются первые 6 плиток по порядку: сначала Instagram, потом Telegram.",
    files: [{ key: "file_url", label: "Обложка плитки (9:16)", accept: "image", spec: SPEC.social, required: true, hint: "JPG или WebP, 1080×1920" }],
    link: true,
    captionLabel: "Подпись: аккаунт или название поста",
    source: true,
    videoFlag: true,
    defaultMediaType: "image",
  },
};

const SOURCES: { value: string; label: string; order: number }[] = [
  { value: "Instagram", label: "Instagram Imperial Yachting UAE (Reels)", order: 10 },
  { value: "Telegram", label: "Telegram Imperial Yachting", order: 20 },
  { value: "YouTube", label: "YouTube Imperial Wave", order: 30 },
];

type Draft = Partial<ContentSlotRow> & { place: SlotPlace };

const inputCls = "w-full px-3 py-2 rounded-lg bg-navy-900 border border-white/10 text-white text-sm focus:outline-none focus:ring-1 focus:ring-gold-500/50";

function status(s: ContentSlotRow): { text: string; cls: string } {
  const now = new Date();
  if (!s.active) return { text: "Выключено", cls: "text-white/40 bg-white/5" };
  if (isSlotVisible(s, now)) return { text: "На сайте", cls: "text-emerald-400 bg-emerald-500/10" };
  if (s.show_from && s.show_from > dubaiToday(now)) return { text: `Ждёт ${s.show_from}`, cls: "text-amber-400 bg-amber-500/10" };
  return { text: "Срок вышел", cls: "text-red-400 bg-red-500/10" };
}

export default function AdminContent() {
  const [place, setPlace] = useState<SlotPlace>("hero");
  const [rows, setRows] = useState<ContentSlotRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);

  const [tick, setTick] = useState(0);
  const load = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let live = true;
    void Promise.resolve(createClient().from("content_slots").select("*").order("place").order("sort_order")).then(({ data, error: err }) => {
      if (!live) return;
      if (err) {
        setError(/does not exist|schema cache/i.test(err.message) ? "Таблицы мест ещё не созданы: нужна миграция 20261201_content_slots_and_blog.sql." : err.message);
        setRows([]);
      } else {
        setError("");
        setRows((data ?? []) as ContentSlotRow[]);
      }
      setLoading(false);
    });
    return () => {
      live = false;
    };
  }, [tick]);

  const cfg = PLACES[place];
  const list = rows.filter((r) => r.place === place);

  async function save() {
    if (!draft) return;
    const c = PLACES[draft.place];
    const miss = c.files.find((f) => f.required && !draft[f.key]);
    if (miss) return setError(`Загрузите файл: ${miss.label}`);
    if (c.captionRequired && !draft.caption?.trim()) return setError("Нужна подпись");
    if (c.captionMax && (draft.caption?.length ?? 0) > c.captionMax) return setError(`Подпись — не больше ${c.captionMax} знаков`);
    if (draft.show_from && draft.show_to && draft.show_from > draft.show_to) return setError("«С» позже «По»");
    setSaving(true);
    setError("");
    const body = {
      place: draft.place,
      file_url: draft.file_url!,
      file_mobile_url: draft.file_mobile_url || null,
      poster_url: draft.poster_url || null,
      poster_mobile_url: draft.poster_mobile_url || null,
      media_type: draft.media_type ?? c.defaultMediaType,
      link_url: c.link ? draft.link_url?.trim() || null : null,
      caption: draft.caption?.trim() ?? "",
      source_label: c.source ? draft.source_label || null : null,
      show_from: draft.show_from || null,
      show_to: draft.show_to || null,
      sort_order: draft.sort_order ?? 0,
      active: draft.active ?? true,
    };
    const supabase = createClient();
    const { error: err } = draft.id
      ? await supabase.from("content_slots").update(body).eq("id", draft.id)
      : await supabase.from("content_slots").insert(body);
    setSaving(false);
    if (err) return setError(err.message);
    setDraft(null);
    load();
  }

  async function remove(r: ContentSlotRow) {
    if (!confirm("Удалить запись? Файлы останутся в хранилище.")) return;
    const { error: err } = await createClient().from("content_slots").delete().eq("id", r.id);
    if (err) setError(err.message);
    load();
  }

  const set = (patch: Partial<Draft>) => setDraft((d) => (d ? { ...d, ...patch } : d));

  return (
    <>
      <AdminHeader />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="font-heading text-3xl font-bold text-white mb-1">Контент</h1>
        <p className="text-white/50 mb-6">Первый экран, баннер, сторис и «из соцсетей» главной: положите файл, ссылку и срок — сайт покажет сам, без выкатки (до минуты).</p>
        <ContentNav current="/admin/content" />

        <div className="flex flex-wrap gap-2 mb-4">
          {(Object.keys(PLACES) as SlotPlace[]).map((p) => (
            <button
              key={p}
              onClick={() => {
                setPlace(p);
                setDraft(null);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium border ${place === p ? "bg-white/10 border-white/20 text-white" : "border-white/10 text-white/50 hover:text-white"}`}
            >
              {PLACES[p].title}
            </button>
          ))}
        </div>
        <p className="text-sm text-white/40 mb-6">{cfg.where}</p>

        {error ? <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-300">{error}</div> : null}

        {draft ? (
          <div className="mb-8 p-6 rounded-xl bg-navy-800 border border-white/10 space-y-5">
            <h2 className="font-heading text-lg font-bold text-white">{draft.id ? "Правка записи" : "Новая запись"}: {cfg.title}</h2>
            {cfg.files.map((f) => (
              <FileField
                key={f.key}
                label={f.label}
                hint={f.hint}
                accept={f.accept}
                spec={f.spec}
                required={f.required}
                folder={draft.place}
                value={draft[f.key]}
                onChange={(url, file) =>
                  set({ [f.key]: url, ...(f.key === "file_url" && place === "story" && file ? { media_type: file.type.startsWith("video/") ? "video" : "image" } : {}) } as Partial<Draft>)
                }
              />
            ))}
            {cfg.source ? (
              <div>
                <label className="block text-sm font-medium text-white/70 mb-1">Откуда</label>
                <select
                  className={inputCls}
                  value={draft.source_label ?? ""}
                  onChange={(e) => {
                    const s = SOURCES.find((x) => x.value === e.target.value);
                    set({ source_label: e.target.value, ...(s && !draft.id ? { sort_order: s.order } : {}) });
                  }}
                >
                  <option value="">—</option>
                  {SOURCES.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>
            ) : null}
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1">{cfg.captionLabel}</label>
              <input className={inputCls} value={draft.caption ?? ""} maxLength={cfg.captionMax} onChange={(e) => set({ caption: e.target.value })} />
            </div>
            {cfg.link ? (
              <div>
                <label className="block text-sm font-medium text-white/70 mb-1">Ссылка (куда ведёт по нажатию)</label>
                <input className={inputCls} placeholder="https://… или /fleet" value={draft.link_url ?? ""} onChange={(e) => set({ link_url: e.target.value })} />
              </div>
            ) : null}
            {cfg.videoFlag ? (
              <label className="flex items-center gap-2 text-sm text-white/70">
                <input type="checkbox" checked={draft.media_type === "video"} onChange={(e) => set({ media_type: e.target.checked ? "video" : "image" })} />
                Это видео (на плитке значок воспроизведения)
              </label>
            ) : null}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-white/70 mb-1">Показывать с</label>
                <input type="date" className={inputCls} value={draft.show_from ?? ""} onChange={(e) => set({ show_from: e.target.value || null })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-1">По (включительно)</label>
                <input type="date" className={inputCls} value={draft.show_to ?? ""} onChange={(e) => set({ show_to: e.target.value || null })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-1">Порядок (меньше — раньше)</label>
                <input type="number" className={inputCls} value={draft.sort_order ?? 0} onChange={(e) => set({ sort_order: Number(e.target.value) || 0 })} />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-white/70">
              <input type="checkbox" checked={draft.active ?? true} onChange={(e) => set({ active: e.target.checked })} />
              Включено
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
            onClick={() => setDraft({ place, active: true, sort_order: list.length ? Math.max(...list.map((r) => r.sort_order)) + 10 : 0, media_type: cfg.defaultMediaType })}
            className="mb-6 flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-navy-950 font-heading font-semibold"
          >
            <Plus className="w-5 h-5" /> Добавить
          </button>
        )}

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 text-gold-500 animate-spin" /></div>
        ) : list.length === 0 ? (
          <p className="text-white/30 py-8 text-center bg-navy-800 rounded-xl border border-white/5">Записей нет — на сайте прежний вид.</p>
        ) : (
          <div className="space-y-3">
            {list.map((r) => {
              const st = status(r);
              const thumb = r.media_type === "video" ? r.poster_url : r.file_url;
              return (
                <div key={r.id} className="flex items-center gap-4 p-4 bg-navy-800 rounded-xl border border-white/5">
                  <div className="w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden bg-navy-900">
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumb} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <video src={r.file_url} muted preload="metadata" className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium truncate">{[r.source_label, r.caption].filter(Boolean).join(" · ") || "(без подписи)"}</p>
                    <p className="text-xs text-white/40 truncate">
                      Порядок {r.sort_order} · {r.show_from ?? "…"} — {r.show_to ?? "…"}{r.link_url ? ` · ${r.link_url}` : ""}
                    </p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs ${st.cls}`}>{st.text}</span>
                  <button onClick={() => setDraft({ ...r })} className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/5" aria-label="Править"><Edit className="w-4 h-4" /></button>
                  <button onClick={() => remove(r)} className="p-2 rounded-lg text-white/50 hover:text-red-400 hover:bg-white/5" aria-label="Удалить"><Trash2 className="w-4 h-4" /></button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

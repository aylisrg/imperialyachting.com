"use client";

import { useRef, useState } from "react";
import { Loader2, Upload, X } from "lucide-react";
import { fileProblems, readFileFacts, type FileSpec } from "@/lib/content-files";
import { uploadSiteFile } from "@/lib/content-upload";

interface Props {
  label: string;
  hint?: string;
  value: string | null | undefined;
  onChange: (url: string | null, file?: File) => void;
  /** image, video, or both */
  accept: "image" | "video" | "both";
  spec: FileSpec;
  folder: string;
  required?: boolean;
}

const ACCEPT = {
  image: "image/jpeg,image/png,image/webp,image/avif",
  video: "video/mp4",
  both: "image/jpeg,image/png,image/webp,image/avif,video/mp4",
} as const;

const isVideoUrl = (u: string) => /\.mp4($|\?)/i.test(u);

/** One uploaded file: pick → check the shape → upload → public URL. Warnings never block. */
export function FileField({ label, hint, value, onChange, accept, spec, folder, required }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [notes, setNotes] = useState<string[]>([]);
  const [error, setError] = useState("");

  async function pick(file: File) {
    setBusy(true);
    setError("");
    const n: string[] = [];
    try {
      n.push(...fileProblems(await readFileFacts(file), spec));
      const url = await uploadSiteFile(file, folder, (s) => n.push(s));
      onChange(url, file);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не загрузилось");
    } finally {
      setNotes(n);
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-white/70">
        {label}
        {required ? <span className="text-gold-400"> *</span> : null}
      </label>
      <div className="flex items-start gap-3">
        <div className="w-24 h-24 flex-shrink-0 rounded-lg bg-navy-900 border border-white/10 overflow-hidden flex items-center justify-center">
          {value ? (
            isVideoUrl(value) ? (
              <video src={value} muted preload="metadata" className="w-full h-full object-cover" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={value} alt="" className="w-full h-full object-contain" />
            )
          ) : (
            <Upload className="w-5 h-5 text-white/20" />
          )}
        </div>
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => input.current?.click()}
              className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white/80 hover:bg-white/10 disabled:opacity-50 flex items-center gap-2"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {value ? "Заменить файл" : "Выбрать файл"}
            </button>
            {value && !busy ? (
              <button type="button" onClick={() => onChange(null)} className="p-1.5 rounded-lg text-white/40 hover:text-white" title="Убрать файл" aria-label="Убрать файл">
                <X className="w-4 h-4" />
              </button>
            ) : null}
            <input
              ref={input}
              type="file"
              accept={ACCEPT[accept]}
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void pick(f);
              }}
            />
          </div>
          <p className="text-xs text-white/35">{hint ?? `${spec.size}`}</p>
          {notes.map((t) => (
            <p key={t} className="text-xs text-amber-400">{t}</p>
          ))}
          {error ? <p className="text-xs text-red-400">{error}</p> : null}
        </div>
      </div>
    </div>
  );
}

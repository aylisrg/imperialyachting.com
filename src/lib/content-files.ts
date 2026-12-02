/**
 * IY-2586: what each content place expects from an uploaded file (content map:
 * wiki "Маркетинг/Места под контент на сайтах"). The admin only warns — it never blocks.
 */

export interface FileSpec {
  /** width ÷ height */
  ratio: number;
  /** "1920×1080", for the hint */
  size: string;
  /** longest video, seconds */
  maxSeconds?: number;
  minSeconds?: number;
}

export const SPEC = {
  heroDesktop: { ratio: 16 / 9, size: "1920×1080", minSeconds: 5, maxSeconds: 30 },
  heroPhone: { ratio: 9 / 16, size: "1080×1920", minSeconds: 5, maxSeconds: 30 },
  posterDesktop: { ratio: 16 / 9, size: "1920×1080" },
  posterPhone: { ratio: 9 / 16, size: "1080×1920" },
  bannerDesktop: { ratio: 1920 / 400, size: "1920×400" },
  bannerPhone: { ratio: 1080 / 600, size: "1080×600" },
  story: { ratio: 9 / 16, size: "1080×1920", maxSeconds: 30 },
  social: { ratio: 9 / 16, size: "1080×1920" },
  blogCover: { ratio: 16 / 9, size: "1920×1080" },
} as const satisfies Record<string, FileSpec>;

export interface FileFacts {
  width: number;
  height: number;
  /** seconds; video only */
  duration?: number;
  type: string;
}

/** Human-readable (Russian) warnings; an empty list means the file fits the place. */
export function fileProblems(f: FileFacts, spec: FileSpec): string[] {
  const out: string[] = [];
  if (f.width > 0 && f.height > 0) {
    const r = f.width / f.height;
    if (Math.abs(r - spec.ratio) / spec.ratio > 0.03) {
      out.push(`Пропорции ${f.width}×${f.height} не те — нужны ${spec.size}.`);
    }
  }
  if (f.type.startsWith("video/")) {
    if (f.type !== "video/mp4") out.push("Видео должно быть MP4 (H.264).");
    if (f.duration != null) {
      if (spec.maxSeconds && f.duration > spec.maxSeconds + 0.5) out.push(`Ролик ${Math.round(f.duration)} с — нужно не больше ${spec.maxSeconds} с.`);
      if (spec.minSeconds && f.duration < spec.minSeconds - 0.5) out.push(`Ролик ${Math.round(f.duration)} с — нужно не меньше ${spec.minSeconds} с.`);
    }
  }
  return out;
}

/** Reads width/height/duration in the browser. */
export function readFileFacts(file: File): Promise<FileFacts> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const done = (f: Omit<FileFacts, "type">) => {
      URL.revokeObjectURL(url);
      resolve({ ...f, type: file.type });
    };
    if (file.type.startsWith("video/")) {
      const v = document.createElement("video");
      v.preload = "metadata";
      v.onloadedmetadata = () => done({ width: v.videoWidth, height: v.videoHeight, duration: v.duration });
      v.onerror = () => done({ width: 0, height: 0 });
      v.src = url;
    } else {
      const img = new Image();
      img.onload = () => done({ width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = () => done({ width: 0, height: 0 });
      img.src = url;
    }
  });
}

/** Storage-safe name: `<folder>/<time>-<name>`. */
export function storagePath(folder: string, fileName: string, now: number = Date.now()): string {
  return `${folder}/${now}-${fileName.replace(/[^a-z0-9.-]/gi, "_")}`;
}

/** Title → URL slug for an article. */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

import { createClient } from "@/lib/supabase/client";
import { compressImage, formatFileSize, getOptimalCompressionSettings, shouldCompressImage } from "@/lib/image-compression";
import { storagePath } from "@/lib/content-files";

export const CONTENT_BUCKET = "site-content";

/** Uploads one file (browser, admin session) into the content bucket and returns its public URL. Large photos are compressed first, as in the fleet uploader. */
export async function uploadSiteFile(file: File, folder: string, onNote?: (s: string) => void): Promise<string> {
  let out = file;
  if (file.type.startsWith("image/") && shouldCompressImage(file, 2)) {
    try {
      const r = await compressImage(file, getOptimalCompressionSettings(file.size));
      out = r.compressedFile;
      onNote?.(`Сжато: ${formatFileSize(file.size)} → ${formatFileSize(r.compressedSize)}`);
    } catch {
      onNote?.("Сжать не вышло, грузится исходный файл");
    }
  }
  const supabase = createClient();
  const path = storagePath(folder, out.name);
  const { error } = await supabase.storage.from(CONTENT_BUCKET).upload(path, out, { cacheControl: "31536000", upsert: false });
  if (error) throw new Error(error.message);
  return supabase.storage.from(CONTENT_BUCKET).getPublicUrl(path).data.publicUrl;
}

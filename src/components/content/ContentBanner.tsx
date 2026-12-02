import Link from "next/link";
import type { ContentSlotRow } from "@/lib/supabase/types";
import { isExternal, safeLink } from "@/lib/content-slots";

/** IY-2586: banner strip under the first screen. Desktop 1920x400, phone 1080x600; text is in the picture. */
export function ContentBanner({ slot }: { slot: ContentSlotRow }) {
  const href = safeLink(slot.link_url);
  const pic = (
    <picture>
      <source media="(min-width:769px)" srcSet={slot.file_url} />
      <img src={slot.file_mobile_url || slot.file_url} alt={slot.caption} loading="lazy" decoding="async" />
    </picture>
  );
  if (!href) return <div className="cs-banner" role="img" aria-label={slot.caption || undefined}>{pic}</div>;
  return isExternal(href) ? (
    <a className="cs-banner" href={href} target="_blank" rel="noopener noreferrer" aria-label={slot.caption || undefined}>{pic}</a>
  ) : (
    <Link className="cs-banner" href={href} aria-label={slot.caption || undefined}>{pic}</Link>
  );
}

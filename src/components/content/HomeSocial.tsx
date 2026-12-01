import type { ContentSlotRow } from "@/lib/supabase/types";
import { SOCIAL_TILES_MAX, safeLink } from "@/lib/content-slots";

/** IY-2586: "from social" block before the footer: 9:16 tiles with the source label. */
export function HomeSocial({ slots }: { slots: ContentSlotRow[] }) {
  const tiles = slots.slice(0, SOCIAL_TILES_MAX);
  if (!tiles.length) return null;
  return (
    <section className="cs-soc" aria-label="From our channels">
      <div className="cap">From our channels</div>
      <h2 className="serif">Latest<br /><i>from the water.</i></h2>
      <ul className="cs-grid">
        {tiles.map((t) => {
          const href = safeLink(t.link_url);
          const label = `${t.source_label ?? ""}${t.source_label && t.caption ? ": " : ""}${t.caption}`;
          const inner = (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={t.file_url} alt="" loading="lazy" decoding="async" />
              {t.media_type === "video" ? <span className="cs-play" /> : null}
              <span className="m">
                {t.source_label ? <b>{t.source_label}</b> : null}
                {t.caption ? <small>{t.caption}</small> : null}
              </span>
            </>
          );
          return (
            <li key={t.id}>
              {href ? (
                <a className="cs-tile" href={href} target="_blank" rel="noopener noreferrer" aria-label={label || undefined}>{inner}</a>
              ) : (
                <div className="cs-tile">{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

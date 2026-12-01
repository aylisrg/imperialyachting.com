"use client";

import { useRef, useState } from "react";
import type { ContentSlotRow } from "@/lib/supabase/types";
import { isExternal, safeLink } from "@/lib/content-slots";

/**
 * IY-2586: stories row: circles with a caption; a tap opens the 9:16 story full screen,
 * taps on the left / right edge page through, the cross or a swipe down closes.
 */
export function HomeStories({ slots }: { slots: ContentSlotRow[] }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const y0 = useRef(0);
  const [n, setN] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(new Set());
  if (!slots.length) return null;

  const show = (i: number) => {
    if (i < 0) i = 0;
    if (i >= slots.length) {
      dlg.current?.close();
      return;
    }
    setN(i);
    setSeen((s) => new Set(s).add(i));
  };
  const cur = slots[Math.min(n, slots.length - 1)];
  const href = safeLink(cur.link_url);
  const thumb = (s: ContentSlotRow) => (s.media_type === "video" ? s.poster_url : s.file_url);

  return (
    <section className="cs-stories" aria-label="Stories">
      <ul>
        {slots.map((s, i) => (
          <li key={s.id}>
            <button
              className={seen.has(i) ? "cs-st seen" : "cs-st"}
              onClick={() => {
                show(i);
                dlg.current?.showModal();
              }}
            >
              <span className="cs-ring">
                {thumb(s) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumb(s)!} alt="" loading="lazy" decoding="async" />
                ) : (
                  <video src={s.file_url} muted playsInline preload="metadata" aria-hidden="true" />
                )}
              </span>
              <span className="t">{s.caption}</span>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dlg}
        className="cs-dlg"
        aria-label="Story"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") show(n + 1);
          if (e.key === "ArrowLeft") show(n - 1);
        }}
        onTouchStart={(e) => {
          y0.current = e.touches[0].clientY;
        }}
        onTouchEnd={(e) => {
          if (e.changedTouches[0].clientY - y0.current > 90) dlg.current?.close();
        }}
      >
        <div className="cs-frame">
          {cur.media_type === "video" ? (
            <video key={cur.id} src={cur.file_url} poster={cur.poster_url ?? undefined} autoPlay muted playsInline onEnded={() => show(n + 1)} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={cur.id} src={cur.file_url} alt={cur.caption} />
          )}
          <button className="cs-tap l" onClick={() => show(n - 1)} aria-label="Previous story" />
          <button className="cs-tap r" onClick={() => show(n + 1)} aria-label="Next story" />
        </div>
        <div className="cs-top">
          <div className="cs-bars">{slots.map((s, k) => <i key={s.id} className={k <= n ? "on" : undefined} />)}</div>
          <div className="cs-row">
            <span className="cap">{cur.caption}</span>
            <button className="cs-x" onClick={() => dlg.current?.close()} aria-label="Close">×</button>
          </div>
        </div>
        {href ? (
          <a className="cs-go cap" href={href} {...(isExternal(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>Open</a>
        ) : null}
      </dialog>
    </section>
  );
}

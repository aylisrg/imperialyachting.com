"use client";

import { useEffect, useRef, useState } from "react";
import type { ContentSlotRow } from "@/lib/supabase/types";
import { isExternal, safeLink } from "@/lib/content-slots";
import { STORY_HOLD_MS, STORY_IMAGE_MS, StoryTimer } from "@/lib/story-timer";

/**
 * IY-2586: stories row: circles with a caption; a tap opens the 9:16 story full screen.
 * Image stories move on by themselves after 7 s, video stories when the video ends; holding a
 * finger or the mouse pauses everything, a short tap on the left / right edge pages through,
 * the cross or a swipe down closes. Videos start muted; the speaker button turns the sound on.
 * With prefers-reduced-motion nothing advances by itself (manual paging stays).
 */
export function HomeStories({ slots }: { slots: ContentSlotRow[] }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const y0 = useRef(0);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const justHeld = useRef(false);
  const timer = useRef<StoryTimer | null>(null);
  const [n, setN] = useState(0);
  const [open, setOpen] = useState(false);
  const [held, setHeld] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [muted, setMuted] = useState(true);
  const [vp, setVp] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [seen, setSeen] = useState<Set<number>>(new Set());

  const total = slots.length;
  const cur = slots[Math.min(n, Math.max(total - 1, 0))];
  const isVideo = cur?.media_type === "video";
  const paused = held || hidden;

  const show = (i: number) => {
    if (i < 0) i = 0;
    if (i >= total) {
      dlg.current?.close();
      return;
    }
    setN(i);
    setVp(0);
    setSeen((s) => new Set(s).add(i));
  };

  useEffect(() => {
    setReduced(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false);
    const vis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, []);

  // image story: move on after 7 s
  useEffect(() => {
    if (!open || isVideo || reduced || !cur) return;
    const t = new StoryTimer(() => show(n + 1), STORY_IMAGE_MS);
    timer.current = t;
    if (!document.hidden) t.start();
    return () => {
      t.stop();
      timer.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, n, isVideo, reduced]);

  // hold / hidden tab: pause and resume the timer and the video
  useEffect(() => {
    if (paused) {
      timer.current?.pause();
      vid.current?.pause();
    } else {
      timer.current?.resume();
      if (open) void Promise.resolve(vid.current?.play()).catch(() => {});
    }
  }, [paused, open]);

  useEffect(() => {
    if (vid.current) vid.current.muted = muted;
  }, [muted, n, open]);

  if (!total) return null;

  const href = safeLink(cur.link_url);
  const thumb = (s: ContentSlotRow) => (s.media_type === "video" ? s.poster_url : s.file_url);
  const tap = (i: number) => {
    if (justHeld.current) {
      justHeld.current = false;
      return;
    }
    show(i);
  };
  const press = () => {
    justHeld.current = false;
    holdTimer.current = setTimeout(() => {
      justHeld.current = true;
      setHeld(true);
    }, STORY_HOLD_MS);
  };
  const release = () => {
    if (holdTimer.current) clearTimeout(holdTimer.current);
    holdTimer.current = null;
    setHeld(false);
  };

  return (
    <section className="cs-stories" aria-label="Stories">
      <ul>
        {slots.map((s, i) => (
          <li key={s.id}>
            <button
              className={seen.has(i) ? "cs-st seen" : "cs-st"}
              onClick={() => {
                show(i);
                setOpen(true);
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
        onClose={() => {
          setOpen(false);
          release();
          justHeld.current = false;
        }}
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
        <div
          className="cs-frame"
          data-held={held ? "1" : undefined}
          onPointerDown={press}
          onPointerUp={release}
          onPointerCancel={release}
          onPointerLeave={release}
          onContextMenu={(e) => e.preventDefault()}
        >
          {isVideo ? (
            <video
              ref={vid}
              key={cur.id}
              src={cur.file_url}
              poster={cur.poster_url ?? undefined}
              autoPlay
              muted
              playsInline
              loop={reduced}
              onTimeUpdate={(e) => {
                const v = e.currentTarget;
                if (v.duration) setVp(v.currentTime / v.duration);
              }}
              onEnded={() => {
                if (!reduced) show(n + 1);
              }}
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={cur.id} src={cur.file_url} alt={cur.caption} draggable={false} />
          )}
          <button className="cs-tap l" onClick={() => tap(n - 1)} aria-label="Previous story" />
          <button className="cs-tap r" onClick={() => tap(n + 1)} aria-label="Next story" />
        </div>
        <div className="cs-top">
          <div className="cs-bars">
            {slots.map((s, k) => (
              <i key={s.id}>
                <b
                  data-state={k < n ? "done" : k === n ? "active" : "todo"}
                  style={
                    k === n
                      ? isVideo
                        ? { animation: "none", transform: `scaleX(${vp})` }
                        : reduced
                          ? { animation: "none", transform: "scaleX(1)" }
                          : { animationDuration: `${STORY_IMAGE_MS}ms`, animationPlayState: paused ? "paused" : "running" }
                      : undefined
                  }
                />
              </i>
            ))}
          </div>
          <div className="cs-row">
            <span className="cap">{cur.caption}</span>
            <span className="cs-btns">
              {isVideo ? (
                <button
                  className="cs-x cs-snd"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? "Turn sound on" : "Turn sound off"}
                  aria-pressed={!muted}
                  data-muted={muted ? "1" : "0"}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 9.5v5h3.5L12 19V5L7.5 9.5H4z" fill="currentColor" stroke="none" />
                    {muted ? <path d="M16 9.5l5 5M21 9.5l-5 5" /> : <path d="M15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11" />}
                  </svg>
                </button>
              ) : null}
              <button className="cs-x" onClick={() => dlg.current?.close()} aria-label="Close">×</button>
            </span>
          </div>
        </div>
        {href ? (
          <a className="cs-go cap" href={href} {...(isExternal(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>Open</a>
        ) : null}
      </dialog>
    </section>
  );
}

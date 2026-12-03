"use client";

import { useEffect, useRef, useState } from "react";
import { playWhileOnScreen, videoAllowed } from "@/components/home/HomeVideo";

interface Props {
  /** 16:9 video (desktop) */
  desktop: string;
  /** 9:16 video (phone); empty — the desktop file is used on the phone too */
  mobile?: string | null;
  posterDesktop?: string | null;
  posterMobile?: string | null;
  alt: string;
  /** Poster of the built-in clip, used when the slot has no poster. */
  fallbackPoster: string;
}

const PHONE = "(max-width:768px)";

/**
 * IY-2586: first screen from the content slot. The poster is shown at once (and stays with
 * prefers-reduced-motion or Save-Data); the video of the right shape for the screen starts after
 * load, as the built-in clip does.
 */
export function HeroSlotMedia({ desktop, mobile, posterDesktop, posterMobile, alt, fallbackPoster }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!videoAllowed()) return;
    const mq = window.matchMedia(PHONE);
    let t: ReturnType<typeof setTimeout> | undefined;
    const pick = () => setSrc(mq.matches ? mobile || desktop : desktop);
    const go = () => {
      t = setTimeout(pick, 300);
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    const onChange = () => {
      if (src !== null) pick();
    };
    mq.addEventListener("change", onChange);
    return () => {
      window.removeEventListener("load", go);
      mq.removeEventListener("change", onChange);
      if (t) clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [desktop, mobile]);

  useEffect(() => {
    const v = ref.current;
    if (!v || !src) return;
    setPlaying(false);
    v.load();
    v.play().catch(() => {});
  }, [src]);

  useEffect(() => {
    const v = ref.current;
    if (!v || !videoAllowed()) return;
    return playWhileOnScreen(v);
  }, []);

  const pd = posterDesktop || fallbackPoster;
  return (
    <div className="media cs-hero">
      <picture>
        {posterMobile ? <source media={PHONE} srcSet={posterMobile} /> : null}
        <img src={pd} alt={alt} fetchPriority="high" decoding="async" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      </picture>
      <video
        ref={ref}
        className={playing ? "on" : undefined}
        src={src ?? undefined}
        muted
        loop
        playsInline
        autoPlay
        preload="none"
        aria-hidden="true"
        onPlaying={() => setPlaying(true)}
      />
    </div>
  );
}

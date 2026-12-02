"use client";

import { useState } from "react";

/**
 * IY-2586: tile cover with a fallback. YouTube has no maxresdefault for some videos and answers
 * with a 120×90 placeholder (or an error) — then the tile shows the fallback (hqdefault) instead.
 */
export function TileImage({ src, fallback }: { src: string; fallback?: string | null }) {
  const [cur, setCur] = useState(src);
  const toFallback = () => {
    if (fallback && cur !== fallback) setCur(fallback);
  };
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={cur}
      alt=""
      loading="lazy"
      decoding="async"
      onError={toFallback}
      onLoad={(e) => {
        if (e.currentTarget.naturalWidth > 0 && e.currentTarget.naturalWidth <= 120) toFallback();
      }}
    />
  );
}

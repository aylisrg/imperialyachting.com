"use client";

import { useEffect } from "react";

// IY-2996: the "mark what is wrong" button of the empire, sandbox only.
// sborka.json is generated from the shared otmetka module — do not edit it by hand.
const SANDBOX_HOST = "iy-new.sazanoff.ru";

export function Otmetka({ host, run = true }: { host?: string; run?: boolean }) {
  useEffect(() => {
    if ((host ?? window.location.hostname) !== SANDBOX_HOST) return;
    if (document.getElementById("otm-fab")) return;
    // loaded lazily so that no other host ever downloads it
    void import("./sborka.json").then(({ default: s }) => {
      if (document.getElementById("otm-fab")) return;
      const style = document.createElement("style");
      style.dataset.otmetka = "";
      style.textContent = s.css;
      document.head.appendChild(style);
      document.body.insertAdjacentHTML("beforeend", s.html);
      if (!run) return;
      const script = document.createElement("script");
      script.textContent = s.js;
      document.body.appendChild(script);
    });
  }, [host, run]);

  return null;
}

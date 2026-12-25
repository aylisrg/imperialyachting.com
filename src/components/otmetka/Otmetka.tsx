"use client";

import { useEffect } from "react";

// IY-3396, R-0407: the "mark what is wrong" button comes from the shared service of
// the empire by one script line, no embedded copy. Sandbox only; the service itself
// decides who sees the button.
const SANDBOX_HOST = "iy-new.sazanoff.ru";
const SERVICE = "https://hub.sazanoff.ru/_otmetka/otmetka.js";

export function Otmetka({ host }: { host?: string }) {
  useEffect(() => {
    if ((host ?? window.location.hostname) !== SANDBOX_HOST) return;
    if (document.querySelector(`script[src="${SERVICE}"]`)) return;
    const script = document.createElement("script");
    script.src = SERVICE;
    script.defer = true;
    document.body.appendChild(script);
  }, [host]);

  return null;
}

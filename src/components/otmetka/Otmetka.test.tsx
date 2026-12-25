import { render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Otmetka } from "./Otmetka";

const OBSHCHAYA = "https://hub.sazanoff.ru/_otmetka/otmetka.js";
const stroki = () => document.querySelectorAll(`script[src="${OBSHCHAYA}"]`);

afterEach(() => {
  document.head.querySelectorAll("script").forEach((n) => n.remove());
  document.body.innerHTML = "";
});

describe("Otmetka (IY-3396, R-0407)", () => {
  it("connects the shared service by one deferred script and embeds no copy", async () => {
    render(<Otmetka host="iy-new.sazanoff.ru" />);
    await waitFor(() => expect(stroki()).toHaveLength(1));
    expect((stroki()[0] as HTMLScriptElement).defer).toBe(true);
    expect(document.getElementById("otm-fab")).toBeNull();
    expect(document.querySelector("style[data-otmetka]")).toBeNull();
  });

  it("does not add the line twice", async () => {
    render(<><Otmetka host="iy-new.sazanoff.ru" /><Otmetka host="iy-new.sazanoff.ru" /></>);
    await waitFor(() => expect(stroki()).toHaveLength(1));
  });

  it.each(["imperialyachting.com", "www.imperialyachting.com", "new.imperialyachting.com", "localhost"])(
    "stays absent on %s",
    async (host) => {
      render(<Otmetka host={host} />);
      await new Promise((r) => setTimeout(r, 50));
      expect(stroki()).toHaveLength(0);
    },
  );
});

import { render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Otmetka } from "./Otmetka";
import sborka from "./sborka.json";

afterEach(() => {
  document.body.innerHTML = "";
  document.head.querySelectorAll("[data-otmetka]").forEach((n) => n.remove());
});

describe("Otmetka (IY-2996)", () => {
  it("sends remarks to /otmetka for project imperialyachting", () => {
    expect(sborka.js).toContain("/otmetka");
    expect(sborka.js).toContain("imperialyachting");
  });

  it("mounts the button on the sandbox host", async () => {
    render(<Otmetka host="iy-new.sazanoff.ru" run={false} />);
    await waitFor(() => expect(document.getElementById("otm-fab")).not.toBeNull());
  });

  it.each(["imperialyachting.com", "www.imperialyachting.com", "new.imperialyachting.com", "localhost"])(
    "stays absent on %s",
    async (host) => {
      render(<Otmetka host={host} run={false} />);
      await new Promise((r) => setTimeout(r, 50));
      expect(document.getElementById("otm-fab")).toBeNull();
    },
  );
});

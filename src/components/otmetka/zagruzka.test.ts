import { readFileSync } from "fs";
import path from "path";
import { afterEach, describe, expect, it, vi } from "vitest";

const pub = path.resolve(__dirname, "../../../public");
const source = readFileSync(path.join(pub, "otmetka/zagruzka.js"), "utf8");
const bundle = JSON.parse(readFileSync(path.join(pub, "otmetka/sborka.json"), "utf8"));

function run(href: string, probe: { status: number; type?: string } = { status: 404 }, stored = false) {
  const url = new URL(href);
  const location = { hostname: url.hostname, search: url.search, origin: url.origin, pathname: url.pathname, assign: vi.fn() };
  const store = new Map<string, string>(stored ? [["iy-otmetka", "1"]] : []);
  const localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) };
  const fetch = vi.fn(async (u: string) =>
    u === "/otmetka-vhod"
      ? { status: probe.status, type: probe.type ?? "basic" }
      : { ok: true, json: async () => ({ ...bundle, js: "" }) },
  );
  new Function("location", "localStorage", "fetch", source)(location, localStorage, fetch);
  return { fetch, location, store };
}

const settle = () => new Promise((r) => setTimeout(r, 20));
const button = () => document.getElementById("otm-fab");

afterEach(() => {
  document.body.innerHTML = "";
  document.head.querySelectorAll("[data-otmetka]").forEach((n) => n.remove());
});

describe("remark button loader (IY-2795)", () => {
  it("sends remarks to /otmetka for project imperialyachting", () => {
    expect(bundle.js).toContain("/otmetka");
    expect(bundle.js).toContain("imperialyachting");
  });

  it("mounts on the sandbox without a probe", async () => {
    const { fetch } = run("https://iy-new.sazanoff.ru/");
    await settle();
    expect(button()).not.toBeNull();
    expect(fetch).not.toHaveBeenCalledWith("/otmetka-vhod", expect.anything());
  });

  it.each(["https://imperialyachting.com/", "https://www.imperialyachting.com/fleet", "https://new.imperialyachting.com/?otmetka", "http://localhost/?otmetka"])(
    "makes no request and shows nothing to a visitor of %s",
    async (href) => {
      const { fetch } = run(href, { status: 200 });
      await settle();
      expect(fetch).not.toHaveBeenCalled();
      expect(button()).toBeNull();
    },
  );

  it("shows the button on the live site to a signed-in person and remembers them", async () => {
    const { store } = run("https://imperialyachting.com/?otmetka", { status: 200 });
    await settle();
    expect(button()).not.toBeNull();
    expect(store.get("iy-otmetka")).toBe("1");
  });

  it("sends a signed-out person who asked for the button to the imperial login", async () => {
    const { location } = run("https://imperialyachting.com/fleet?otmetka", { status: 401 });
    await settle();
    expect(location.assign).toHaveBeenCalledWith(
      "https://auth.imperialyachting.com/?rd=" + encodeURIComponent("https://imperialyachting.com/fleet"),
    );
    expect(button()).toBeNull();
  });

  it.each([401, 403, 404])("stays silent when the probe answers %i later on", async (status) => {
    const { location } = run("https://imperialyachting.com/", { status }, true);
    await settle();
    expect(location.assign).not.toHaveBeenCalled();
    expect(button()).toBeNull();
  });
});

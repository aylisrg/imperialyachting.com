import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import HomePage from "../page";
import { SERVICE_NAV, SPEEDBOAT_TRANSFER } from "@/lib/constants";

vi.mock("next/font/google", () => ({
  Cormorant_Garamond: () => ({ variable: "font-cormorant" }),
}));
vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("@/components/home/HomeChrome", () => ({ HomeChrome: () => null }));
vi.mock("@/components/home/HomeMotion", () => ({ HomeMotion: () => null }));
vi.mock("@/components/home/HomeVideo", () => ({ HomeVideo: () => null }));
vi.mock("@/lib/content-db", () => ({ fetchSlots: async () => [] }));
vi.mock("@/lib/youtube", () => ({ fetchYouTubeVideos: async () => [] }));
vi.mock("@/components/sections/FAQSection", () => ({ FAQSection: () => null }));

describe("Home services list (IY-2988)", () => {
  it("links each of the five services to its own page", async () => {
    const { container } = render(await HomePage());
    const hrefs = [...container.querySelectorAll(".svc .list a.it")].map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(SERVICE_NAV.map((s) => s.href));
  });

  it("shows the Speedboat price from the constant once, with no separate promo block", async () => {
    const { container } = render(await HomePage());
    const price = `${SPEEDBOAT_TRANSFER.pricePerHourAed.toLocaleString("en-US")} AED per hour, VAT included.`;
    expect(screen.getByRole("link", { name: /Speedboat transfer/ })).toHaveTextContent(price);
    expect(container.querySelectorAll(`a[href="${SPEEDBOAT_TRANSFER.path}"]`)).toHaveLength(1);
  });

  it("links the SPIS technology line under the list to /SPIS", async () => {
    render(await HomePage());
    expect(screen.getByRole("link", { name: "Powered by SPIS technology" })).toHaveAttribute("href", "/SPIS");
  });

  it("keeps the charter search anchors under the list, outside the service links (IY-2798)", async () => {
    const { container } = render(await HomePage());
    for (const name of ["yacht rental Dubai", "yacht charter Dubai"]) {
      expect(screen.getByRole("link", { name })).toHaveAttribute("href", "/services/charter");
    }
    expect(container.querySelectorAll(".svc .list a a")).toHaveLength(0);
    expect(container.querySelectorAll(".svc .list .spis .charter-links a")).toHaveLength(2);
  });
});

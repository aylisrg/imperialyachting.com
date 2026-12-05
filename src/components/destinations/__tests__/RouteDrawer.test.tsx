import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { RouteDrawer } from "../RouteDrawer";
import { mergeWithAdventures } from "@/lib/adventures";
import { destinations } from "@/data/destinations";
import { adventures } from "@/data/adventures";

const items = mergeWithAdventures(destinations);

function open(slug: string) {
  const item = items.find((i) => i.slug === slug)!;
  render(
    <RouteDrawer item={item} isOpen activeTab="overview" onClose={() => {}} onTabChange={() => {}} />,
  );
}

describe("RouteDrawer links (IY-2999)", () => {
  it.each(adventures.map((a) => a.slug))("%s has no link to a missing page", (slug) => {
    open(slug);
    expect(screen.queryByRole("link", { name: "Full Details" })).toBeNull();
    expect(document.querySelector(`a[href="/destinations/${slug}"]`)).toBeNull();
  });

  it("keeps the link for a destination that has a page", () => {
    open("palm-jumeirah");
    expect(screen.getByRole("link", { name: "Full Details" })).toHaveAttribute(
      "href",
      "/destinations/palm-jumeirah",
    );
  });
});

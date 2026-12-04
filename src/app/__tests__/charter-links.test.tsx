import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CharterSearchLinks } from "@/components/wake/CharterSearchLinks";
import { RentalPrices } from "@/components/wake/RentalPrices";

describe("search links and price block (IY-2798)", () => {
  it("links both anchors to the charter page", () => {
    render(<CharterSearchLinks />);
    for (const name of ["yacht rental Dubai", "yacht charter Dubai"]) {
      expect(screen.getByRole("link", { name })).toHaveAttribute("href", "/services/charter");
    }
  });

  it("shows the heading and only the prices it is given", () => {
    render(<RentalPrices rows={[{ slug: "evo4", name: "Evo 43", hourly: null, day: 1234, hours: null }]} />);
    expect(screen.getByRole("heading", { name: "Yacht rental prices in Dubai" })).toBeInTheDocument();
    expect(screen.getByRole("table").textContent).toContain("AED 1,234");
    expect(screen.getByRole("table").textContent).not.toContain("/hr");
  });
});

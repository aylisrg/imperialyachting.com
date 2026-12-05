import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "../Footer";

vi.mock("next/navigation", () => ({ usePathname: () => "/privacy" }));

describe("Footer", () => {
  it("links to the yachts for sale section", () => {
    render(<Footer />);
    expect(screen.getByRole("link", { name: "Yachts for Sale" })).toHaveAttribute(
      "href",
      "/yachts-for-sale",
    );
  });
});

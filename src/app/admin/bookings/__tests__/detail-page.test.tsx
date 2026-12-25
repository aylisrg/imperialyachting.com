import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";

/** ISK-9777: the card is read through the server, so that the read is journalled. */

vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "b1" }),
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock("../../components/AdminHeader", () => ({ AdminHeader: () => null }));
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => {
    throw new Error("the card must not be read from the browser");
  },
}));

afterEach(() => vi.unstubAllGlobals());

describe("/admin/bookings/[id]", () => {
  it("shows the card returned by the API", async () => {
    const booking = {
      id: "b1", yacht_id: "y1", status: "paid", customer_name: "Jane Roe", currency: "AED",
      base_amount: 1, extras_amount: 2, total_amount: 3, deposit_amount: 1, bonus_hours: 0, hours: 2, guests: 4,
    };
    const fetchMock = vi.fn(async () =>
      Response.json({
        booking,
        yachtName: "Sea Breeze",
        lines: [{ id: "l1", qty: 1, unit_price: 2, amount: 2, extra: { name: "Jet ski" } }],
      })
    );
    vi.stubGlobal("fetch", fetchMock);
    const { default: Page } = await import("../[id]/page");
    render(<Page />);
    expect(await screen.findByText("Sea Breeze")).toBeTruthy();
    expect(screen.getByText("Jane Roe")).toBeTruthy();
    expect(screen.getByText("Jet ski")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith("/api/admin/bookings/b1", expect.anything());
  });
});

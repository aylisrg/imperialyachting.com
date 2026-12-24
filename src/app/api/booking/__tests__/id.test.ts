import { describe, it, expect, vi, beforeEach } from "vitest";
import { __resetRateLimitStateForTests } from "@/lib/api/rateLimit";

const mockGetBookingWithExtras = vi.fn();
vi.mock("@/lib/booking/bookings-db", () => ({
  getBookingWithExtras: (...args: unknown[]) => mockGetBookingWithExtras(...args),
}));

function makeRequest(ip = "1.2.3.4") {
  return new Request("https://example.com/api/booking/booking-1", {
    headers: { "x-forwarded-for": ip },
  });
}

const params = Promise.resolve({ id: "booking-1" });

const bookingData = {
  booking: {
    id: "booking-1",
    yachtId: "yacht-1",
    status: "deposit_paid",
    startsAt: "2026-10-01T06:00:00.000Z",
    endsAt: "2026-10-01T10:00:00.000Z",
    hours: 4,
    guests: 6,
    customerName: "Jane Doe",
    customerEmail: "jane.doe@example.com",
    customerPhone: "+971500000000",
    source: "web",
    baseAmount: 4000,
    extrasAmount: 500,
    bonusHours: 1,
    totalAmount: 4500,
    depositAmount: 2250,
    currency: "AED",
    quoteExpiresAt: null,
    holdExpiresAt: null,
    stripeCheckoutId: "cs_test_secret",
    stripePaymentIntentId: "pi_test_secret",
    gcalEventId: null,
    notes: "internal note — never expose",
    createdAt: "2026-09-01T00:00:00.000Z",
    updatedAt: "2026-09-01T00:00:00.000Z",
  },
  extras: [{ id: "be-1", bookingId: "booking-1", extraId: "extra-1", qty: 1, unitPrice: 500, amount: 500, name: "Chef", slug: "chef" }],
  yachtName: "Test Yacht",
  yachtSlug: "test-yacht",
};

describe("GET /api/booking/[id]", () => {
  let log: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    __resetRateLimitStateForTests();
    log = vi.spyOn(console, "log").mockImplementation(() => {});
  });

  const lines = () => log.mock.calls.map((c: unknown[]) => String(c[0]));

  it("returns 404 for an unknown booking and journals the refusal", async () => {
    mockGetBookingWithExtras.mockResolvedValue(null);
    const { GET } = await import("../[id]/route");
    const response = await GET(makeRequest(), { params });
    expect(response.status).toBe(404);
    expect(lines()).toHaveLength(1);
    expect(lines()[0]).toContain("отказ");
    expect(lines()[0]).toContain("1.2.3.4");
  });

  // ISK-9471 (R-1112): по одной ссылке JSON не называет имя, почту, даты и суммы —
  // опросу на странице подтверждения нужен только статус.
  it("returns only id and status and journals the issue", async () => {
    mockGetBookingWithExtras.mockResolvedValue(bookingData);
    const { GET } = await import("../[id]/route");
    const response = await GET(makeRequest(), { params });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: "booking-1", status: "deposit_paid" });
    expect(lines()).toHaveLength(1);
    expect(lines()[0]).toContain("отдано");
    expect(lines()[0]).toContain("1.2.3.4");
    expect(lines()[0]).not.toContain("Jane");
    expect(lines()[0]).not.toContain("jane.doe");
  });

  // Номер брони сам даёт доступ, поэтому в журнал идёт только его начало.
  it("does not write the whole booking id to the journal", async () => {
    mockGetBookingWithExtras.mockResolvedValue(null);
    const { GET } = await import("../[id]/route");
    const id = "11111111-2222-3333-4444-555555555555";
    await GET(makeRequest(), { params: Promise.resolve({ id }) });
    expect(lines()[0]).toContain("11111111");
    expect(lines()[0]).not.toContain(id);
  });
});

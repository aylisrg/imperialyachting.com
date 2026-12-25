// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach, type MockInstance } from "vitest";

/** ISK-9777 (R-1112, R-1113): every issuance and refusal is one journal line. */

const IP = "203.0.113.7";
const TOKEN = "t".repeat(32);
const CRON = "c".repeat(32);
const USER = { id: "abcdef12-3456-7890-abcd-ef1234567890", email: "admin.person@example.com" };
const EMAIL = "visitor.person@example.com";
const BOOKING = { id: "11112222-3333-4444-5555-666677778888", yacht_id: "y1", customer_name: "Jane Secretname" };
const BOOKING_PATH = BOOKING.id;

const state = vi.hoisted(() => ({
  user: null as null | { id: string; email: string },
  unlocked: false,
  linkOk: false,
}));

vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), after: vi.fn() }));

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabase: vi.fn(async () => ({
    auth: { getUser: async () => ({ data: { user: state.user } }) },
    from: (table: string) => {
      const one: Record<string, unknown> = { bookings: BOOKING, yachts: { name: "Yacht" }, analytics_hypotheses: { id: "h1" } };
      const result = { data: [], error: null, count: 0 };
      const chain: Record<string, unknown> = {
        single: async () => ({ data: one[table] ?? null, error: null }),
        then: (resolve: (v: unknown) => unknown) => resolve(result),
      };
      for (const m of ["select", "eq", "in", "order", "range", "limit", "update"]) chain[m] = () => chain;
      return chain;
    },
  })),
}));
vi.mock("@/lib/supabase/admin", () => ({ createAdminSupabase: vi.fn() }));

vi.mock("@/lib/documents-auth", () => ({
  getDocumentsViewer: async () => (state.unlocked ? { email: EMAIL } : null),
}));
vi.mock("@/lib/documents-access", () => ({ accessContextFromRequest: () => ({}), recordDownload: vi.fn() }));
vi.mock("@/lib/documents", () => ({ getDocumentBySlug: (slug: string) => ({ slug }) }));
vi.mock("@/lib/documents-files", () => ({ getDocumentFilePath: () => __filename }));

vi.mock("@/lib/sales/file-token", () => ({
  verifyFileToken: () => (state.linkOk ? { location: "boat/spec.pdf", fileName: "spec.pdf" } : null),
  resolveBundledFile: () => __filename,
}));

vi.mock("mcp-handler", () => ({ createMcpHandler: () => async () => new Response("{}", { status: 200 }) }));
vi.mock("@/lib/mcp/sales-admin/server", () => ({ registerSalesAdminServer: vi.fn() }));

let log: MockInstance<typeof console.log>;
const lines = () => log.mock.calls.map((c) => String(c[0])).filter((l) => l.includes(" выдача "));

beforeEach(() => {
  state.user = null;
  state.unlocked = false;
  state.linkOk = false;
  vi.stubEnv("SALES_ADMIN_TOKEN", TOKEN);
  vi.stubEnv("ANALYTICS_CRON_SECRET", CRON);
  log = vi.spyOn(console, "log").mockImplementation(() => {});
});
afterEach(() => {
  log.mockRestore();
  vi.unstubAllEnvs();
});

function req(url: string, init: RequestInit & { headers?: Record<string, string> } = {}) {
  return new Request(`https://example.com${url}`, { ...init, headers: { "x-forwarded-for": IP, ...init.headers } });
}
const params = <T,>(v: T) => ({ params: Promise.resolve(v) });

/** One request, one line: right section, outcome, who; no personal data or keys. */
async function expectLine(res: Response, kind: string, outcome: "отдано" | "отказ", who: string) {
  const all = lines();
  expect(all).toHaveLength(1);
  expect(all[0]).toMatch(new RegExp(`^\\d{4}-\\d\\d-\\d\\dT\\S+ выдача ${kind}: `));
  expect(all[0]).toContain(`${who}, от ${IP} `);
  expect(all[0].endsWith(`· ${outcome}`)).toBe(true);
  for (const secret of [TOKEN, CRON, EMAIL, USER.email, BOOKING.customer_name, BOOKING.id]) {
    expect(all[0]).not.toContain(secret);
  }
}

async function expectDenied(res: Response, status: number) {
  expect(res.status).toBe(status);
  expect(await res.text()).toContain("вне допуска");
}

describe("admin/bookings/[id]", () => {
  const get = async () => {
    const route = await import("@/app/api/admin/bookings/[id]/route");
    return route.GET(req(`/api/admin/bookings/${BOOKING_PATH}`), params({ id: BOOKING.id }));
  };
  const patch = async () => {
    const route = await import("@/app/api/admin/bookings/[id]/route");
    return route.PATCH(
      req(`/api/admin/bookings/${BOOKING_PATH}`, { method: "PATCH", body: "{}" }),
      params({ id: BOOKING.id })
    );
  };

  it("issues the card to an admin", async () => {
    state.user = USER;
    const res = await get();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ booking: BOOKING, yachtName: "Yacht", lines: [] });
    await expectLine(res, "брони", "отдано", "админ abcdef12");
  });

  it("refuses the card without a session", async () => {
    const res = await get();
    await expectDenied(res, 401);
    await expectLine(res, "брони", "отказ", "не назван");
  });

  it("refuses an action without a session", async () => {
    const res = await patch();
    await expectDenied(res, 401);
    await expectLine(res, "брони", "отказ", "не назван");
  });
});

describe("documents/file", () => {
  const get = async () => {
    const { GET } = await import("@/app/api/documents/file/[slug]/route");
    return GET(req("/api/documents/file/price"), params({ slug: "price" }));
  };
  it("issues", async () => {
    state.unlocked = true;
    const res = await get();
    expect(res.status).toBe(200);
    await expectLine(res, "документа", "отдано", "по ссылке из письма #" + (await hash8(EMAIL)));
  });
  it("refuses", async () => {
    const res = await get();
    await expectDenied(res, 401);
    await expectLine(res, "документа", "отказ", "не назван");
  });
});

describe("sales/file", () => {
  const get = async () => {
    const { GET } = await import("@/app/api/sales/file/route");
    return GET(req("/api/sales/file?t=signed-link-value"));
  };
  it("issues", async () => {
    state.linkOk = true;
    const res = await get();
    expect(res.status).toBe(200);
    await expectLine(res, "материала продажи", "отдано", "по подписанной ссылке");
    expect(lines()[0]).not.toContain("signed-link-value");
  });
  it("refuses without revealing the file", async () => {
    const res = await get();
    await expectDenied(res, 403);
    await expectLine(res, "материала продажи", "отказ", "не назван");
    expect(lines()[0]).not.toContain("spec.pdf");
  });
});

describe("mcp/sales", () => {
  const call = async (auth: boolean) => {
    const { POST } = await import("@/app/api/mcp/sales/route");
    const body = JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: { name: "sales_list_downloads", arguments: { email: EMAIL } },
    });
    const headers: Record<string, string> = auth ? { authorization: `Bearer ${TOKEN}` } : {};
    return POST(req("/api/mcp/sales", { method: "POST", body, headers }));
  };
  it("issues and names the tool, not its arguments", async () => {
    const res = await call(true);
    expect(res.status).toBe(200);
    await expectLine(res, "MCP продаж", "отдано", "по ключу админа");
    expect(lines()[0]).toContain("tools/call sales_list_downloads");
  });
  it("refuses", async () => {
    const res = await call(false);
    await expectDenied(res, 401);
    await expectLine(res, "MCP продаж", "отказ", "не назван");
  });
});

describe("analytics/reports", () => {
  const get = async (headers: Record<string, string> = {}) => {
    const { GET } = await import("@/app/api/analytics/reports/route");
    return GET(req("/api/analytics/reports", { headers }));
  };
  it("issues to the cron key", async () => {
    const res = await get({ authorization: `Bearer ${CRON}` });
    expect(res.status).toBe(200);
    await expectLine(res, "аналитики", "отдано", "крон по ключу");
  });
  it("refuses", async () => {
    const res = await get();
    await expectDenied(res, 401);
    await expectLine(res, "аналитики", "отказ", "не назван");
  });
});

describe("analytics/hypotheses", () => {
  const get = async () => {
    const { GET } = await import("@/app/api/analytics/hypotheses/route");
    return GET(req("/api/analytics/hypotheses"));
  };
  const patch = async () => {
    const { PATCH } = await import("@/app/api/analytics/hypotheses/route");
    return PATCH(req("/api/analytics/hypotheses", { method: "PATCH", body: JSON.stringify({ id: "h1" }) }));
  };
  it("issues to an admin", async () => {
    state.user = USER;
    const res = await get();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ hypotheses: [] });
    await expectLine(res, "аналитики", "отдано", "админ abcdef12");
  });
  it("refuses reading without access", async () => {
    const res = await get();
    await expectDenied(res, 401);
    await expectLine(res, "аналитики", "отказ", "не назван");
  });
  it("refuses a change without access", async () => {
    const res = await patch();
    await expectDenied(res, 401);
    await expectLine(res, "аналитики", "отказ", "не назван");
  });
});

describe("journal line", () => {
  it("cannot be forged through request values", async () => {
    const { logBookingIssuance } = await import("@/lib/booking/issuance-log");
    logBookingIssuance("статус", "a\nb · c", "1.2.3.4\r\nподделка · отдано", "отказ");
    expect(lines()[0]).not.toMatch(/[\r\n]/);
    expect(lines()[0].split(" · ")).toHaveLength(4);
  });
});

async function hash8(value: string) {
  const { createHash } = await import("node:crypto");
  return createHash("sha256").update(value).digest("hex").slice(0, 8);
}

import { describe, it, expect, vi, afterEach } from "vitest";

const resolveMaterials = vi.fn(async (..._args: unknown[]) => [
  { id: "spec", title: "Spec", files: [{ name: "spec.pdf", url: "x" }] },
]);

vi.mock("@/lib/sales/listings-db", () => ({
  fetchSaleListingBySlug: async () => ({ id: "1", slug: "van-dutch", title: "VanDutch", status: "available" }),
}));
vi.mock("@/lib/sales/materials", () => ({
  fetchSaleMaterialRows: async () => [],
  resolveMaterials: (...args: unknown[]) => resolveMaterials(...args),
}));
vi.mock("@/lib/notify", () => ({ notifySaleDownload: async () => {} }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminSupabase: () => null, isAdminSupabaseConfigured: () => false }));

// Behind the reverse proxy the request URL carries the internal address.
async function originPassedFor(env: string) {
  vi.stubEnv("NODE_ENV", env);
  const { POST } = await import("../download/route");
  const res = await POST(
    new Request("http://localhost:3481/api/sales/download", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": env },
      body: JSON.stringify({ slug: "van-dutch", email: "a@example.com", materialIds: ["spec"] }),
    })
  );
  expect(res.status).toBe(200);
  return resolveMaterials.mock.lastCall?.[3];
}

describe("sale download links", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("point to the public site in production, not to the internal address", async () => {
    expect(await originPassedFor("production")).toBe("https://imperialyachting.com");
  });

  it("keep the current host outside production", async () => {
    expect(await originPassedFor("development")).toBe("http://localhost:3481");
  });
});

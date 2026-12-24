// @vitest-environment node
import crypto from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookie = vi.hoisted(() => ({ value: undefined as string | undefined }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => (cookie.value ? { value: cookie.value } : undefined),
  }),
}));

import { POST as unlock } from "@/app/api/documents/unlock/route";
import {
  createSessionToken,
  getDocumentsPassword,
  isPasswordValid,
  isSessionTokenValid,
  isUnlocked,
} from "@/lib/documents-auth";

const submit = (password: string) =>
  unlock(
    new Request("http://localhost/api/documents/unlock", {
      method: "POST",
      body: JSON.stringify({ password }),
    })
  );

// Signs the cookie the way the portal does, with a key anyone could guess.
const forge = (key: string) =>
  crypto.createHmac("sha256", key).update("imperial-docs-session-v1").digest("hex");

beforeEach(() => {
  cookie.value = undefined;
  vi.stubEnv("DOCUMENTS_PASSWORD", "");
  vi.stubEnv("DOCUMENTS_SESSION_SECRET", "");
});
afterEach(() => vi.unstubAllEnvs());

describe("documents portal without DOCUMENTS_PASSWORD", () => {
  // Compare booleans only: a failing assertion must not print a password.
  it("has no built-in password", () => {
    expect(getDocumentsPassword() === null).toBe(true);
  });

  it.each(["", "   "])("refuses unlock when the variable is %j", async (value) => {
    vi.stubEnv("DOCUMENTS_PASSWORD", value);
    for (const attempt of [getDocumentsPassword() ?? "guess", "null", "undefined", ""]) {
      const response = await submit(attempt);
      expect(response.status).toBe(401);
      expect(response.headers.get("set-cookie")).toBeNull();
    }
  });

  it("issues and accepts no session, even with a session secret set", async () => {
    vi.stubEnv("DOCUMENTS_SESSION_SECRET", "test-secret");
    expect(createSessionToken()).toBeNull();
    cookie.value = forge("test-secret");
    expect(await isUnlocked()).toBe(false);
  });

  it("rejects cookies signed with a guessable key", () => {
    for (const key of ["imperial-docs::", "imperial-docs::null", "imperial-docs::undefined"]) {
      expect(isSessionTokenValid(forge(key))).toBe(false);
    }
  });
});

describe("documents portal with DOCUMENTS_PASSWORD", () => {
  beforeEach(() => vi.stubEnv("DOCUMENTS_PASSWORD", "test-password"));

  it("unlocks with the configured password and accepts its cookie", async () => {
    expect(isPasswordValid("wrong-password")).toBe(false);
    const response = await submit("test-password");
    expect(response.status).toBe(200);
    cookie.value = response.cookies.get("imperial_docs_session")?.value ;
    expect(await isUnlocked()).toBe(true);
  });
});

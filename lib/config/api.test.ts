import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("API_BASE_URL", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("exports API_BASE_URL when env var is set", async () => {
    process.env.NEXT_PUBLIC_CORE_SERVICE_BASE_URL_API =
      "https://api.example.com";
    const { API_BASE_URL } = await import("@/lib/config/api");
    expect(API_BASE_URL).toBe("https://api.example.com");
  });

  it("throws when env var is not set", async () => {
    delete (process.env as Record<string, string | undefined>)
      .NEXT_PUBLIC_CORE_SERVICE_BASE_URL_API;
    await expect(import("@/lib/config/api")).rejects.toThrow(
      "NEXT_PUBLIC_CORE_SERVICE_BASE_URL_API is not defined",
    );
  });
});

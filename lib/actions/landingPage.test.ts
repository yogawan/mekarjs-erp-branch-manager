import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetAuthToken = vi.hoisted(() => vi.fn());
const mockFetch = vi.hoisted(() => vi.fn());

vi.mock("@/lib/actions/auth", () => ({
  getAuthToken: mockGetAuthToken,
}));

beforeEach(() => {
  vi.clearAllMocks();
  mockGetAuthToken.mockResolvedValue("test-token");
  global.fetch = mockFetch;
});

import {
  createLandingPage,
  getLandingPage,
  updateLandingPage,
} from "@/lib/actions/landingPage";

const BASE = "https://api.test.com/api/branch-manager/landing-page";

const makeValidLandingPage = () => ({
  success: true,
  data: {
    _id: "1",
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z",
    navbar: { logo: "logo.png" },
    hero: { title: "Hero" },
    about: { text: "About" },
    products: { items: [] },
    footer: { text: "Footer" },
  },
});

describe("landingPage actions", () => {
  describe("getLandingPage", () => {
    it("fetches landing page", async () => {
      const valid = makeValidLandingPage();
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(valid),
      } as Response);

      const result = await getLandingPage();
      expect(result).toEqual(valid);
      expect(mockFetch).toHaveBeenCalledWith(BASE, expect.any(Object));
    });

    it("throws when token is missing", async () => {
      mockGetAuthToken.mockResolvedValue(null);
      await expect(getLandingPage()).rejects.toThrow(
        "Session Anda telah berakhir, silakan login kembali",
      );
    });

    it("throws on 404 for get operation", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(getLandingPage()).rejects.toThrow(
        "Landing page belum pernah dibuat, silakan buat yang baru",
      );
    });

    it("throws on invalid response format", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ invalid: true }),
      } as Response);
      await expect(getLandingPage()).rejects.toThrow(
        "Response format tidak valid dari server",
      );
    });
  });

  describe("createLandingPage", () => {
    it("creates landing page", async () => {
      const valid = makeValidLandingPage();
      mockFetch.mockResolvedValue({
        ok: true,
        status: 201,
        json: () => Promise.resolve(valid),
      } as Response);

      const result = await createLandingPage({
        navbar: { logo: "logo.png" },
        hero: { title: "Hero" },
        about: { text: "About" },
        products: { items: [] },
        footer: { text: "Footer" },
      });
      expect(result).toEqual(valid);
    });

    it("throws on 400 for create", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(
        createLandingPage({
          navbar: { logo: "" },
          hero: { title: "" },
          about: { text: "" },
          products: { items: [] },
          footer: { text: "" },
        }),
      ).rejects.toThrow("Landing page sudah ada atau payload belum lengkap");
    });
  });

  describe("updateLandingPage", () => {
    it("updates landing page", async () => {
      const valid = makeValidLandingPage();
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(valid),
      } as Response);

      const result = await updateLandingPage({
        hero: { title: "Updated Hero" },
      });
      expect(result).toEqual(valid);
    });

    it("throws on 404 for update operation", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(updateLandingPage({ hero: { title: "X" } })).rejects.toThrow(
        "Landing page belum pernah dibuat. Gunakan create terlebih dahulu",
      );
    });
  });
});

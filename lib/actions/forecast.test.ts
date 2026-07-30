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
  createInventoryForecast,
  deleteInventoryForecast,
  getInventoryForecastById,
  getInventoryForecasts,
  updateInventoryForecast,
} from "@/lib/actions/forecast";

const _BASE = "https://api.test.com/api/branch-manager/inventory-forecast";

describe("forecast actions", () => {
  describe("getInventoryForecasts", () => {
    it("fetches forecasts", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      const result = await getInventoryForecasts();
      expect(result).toEqual({ data: [] });
    });

    it("throws on 404", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(getInventoryForecasts()).rejects.toThrow(
        "Forecast tidak ditemukan",
      );
    });
  });

  describe("createInventoryForecast", () => {
    it("creates forecast with normalized dates", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 201,
        json: () => Promise.resolve({ _id: "1" }),
      } as Response);

      const result = await createInventoryForecast({
        produkId: "prod1",
        gudangId: "gud1",
        stokSaatIni: 100,
        permintaanDiprediksi: 150,
        periode: "2024-01",
        tanggalPrediksi: "2024-01-15T00:00:00.000Z",
      });
      expect(result).toEqual({ _id: "1" });
    });

    it("throws on 400 for create", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(
        createInventoryForecast({
          produkId: "prod1",
          gudangId: "gud1",
          stokSaatIni: 100,
          permintaanDiprediksi: 150,
        }),
      ).rejects.toThrow();
    });
  });

  describe("getInventoryForecastById", () => {
    it("fetches by id", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ _id: "1" }),
      } as Response);
      expect(await getInventoryForecastById("1")).toEqual({ _id: "1" });
    });
  });

  describe("updateInventoryForecast", () => {
    it("updates with partial payload", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ _id: "1", stokSaatIni: 200 }),
      } as Response);

      const result = await updateInventoryForecast("1", { stokSaatIni: 200 });
      expect(result).toEqual({ _id: "1", stokSaatIni: 200 });
    });

    it("throws on 400 for update context", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(
        updateInventoryForecast("1", { stokSaatIni: 200 }),
      ).rejects.toThrow("Data forecast tidak valid untuk diperbarui");
    });
  });

  describe("deleteInventoryForecast", () => {
    it("deletes forecast", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      } as Response);
      expect(await deleteInventoryForecast("1")).toEqual({ success: true });
    });
  });
});

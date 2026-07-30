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
  createPurchase,
  deletePurchase,
  getPurchaseById,
  getPurchases,
  updatePurchase,
} from "@/lib/actions/purchase";

const _BASE = "https://api.test.com/api/branch-manager/purchase";

describe("purchase actions", () => {
  describe("getPurchases", () => {
    it("fetches purchases successfully", async () => {
      const mockData = { success: true, data: [] };
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockData),
      } as Response);

      const result = await getPurchases();
      expect(result).toEqual(mockData);
    });

    it("throws when no auth token", async () => {
      mockGetAuthToken.mockResolvedValue(null);
      await expect(getPurchases()).rejects.toThrow(
        "Session Anda telah berakhir, silakan login kembali",
      );
    });
  });

  describe("getPurchaseById", () => {
    it("fetches purchase by id", async () => {
      const mockData = { _id: "1", totalHarga: 200 };
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockData),
      } as Response);

      const result = await getPurchaseById("1");
      expect(result).toEqual(mockData);
    });

    it("throws on 404", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(getPurchaseById("1")).rejects.toThrow(
        "Purchase tidak ditemukan",
      );
    });
  });

  describe("createPurchase", () => {
    const payload = {
      supplierId: "sup1",
      namaMaterial: "Kayu",
      hargaPerUnit: 50000,
      jumlah: 10,
    };

    it("creates purchase successfully", async () => {
      const mockData = { _id: "1", totalHarga: 500000 };
      mockFetch.mockResolvedValue({
        ok: true,
        status: 201,
        json: () => Promise.resolve(mockData),
      } as Response);

      const result = await createPurchase(payload);
      expect(result).toEqual(mockData);
    });

    it("throws on error", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 500,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(createPurchase(payload)).rejects.toThrow(
        "Kesalahan server, coba lagi nanti",
      );
    });
  });

  describe("updatePurchase", () => {
    it("updates purchase with partial data", async () => {
      const mockData = { _id: "1", namaMaterial: "Besi" };
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockData),
      } as Response);

      const result = await updatePurchase("1", { namaMaterial: "Besi" });
      expect(result).toEqual(mockData);
    });
  });

  describe("deletePurchase", () => {
    it("deletes purchase successfully", async () => {
      const mockData = { success: true, message: "ok" };
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockData),
      } as Response);

      const result = await deletePurchase("1");
      expect(result).toEqual(mockData);
    });
  });
});

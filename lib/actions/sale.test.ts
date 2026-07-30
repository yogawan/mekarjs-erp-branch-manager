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
  createSale,
  deleteSale,
  getSaleById,
  getSales,
  updateSale,
} from "@/lib/actions/sale";

const BASE = "https://api.test.com/api/branch-manager/sale";

describe("sale actions", () => {
  describe("getSales", () => {
    it("fetches sales with auth token", async () => {
      const mockData = { success: true, data: [{ _id: "1", totalHarga: 100 }] };
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockData),
      } as Response);

      const result = await getSales();
      expect(mockFetch).toHaveBeenCalledWith(`${BASE}`, expect.any(Object));
      expect(result).toEqual(mockData);
    });

    it("throws when no auth token", async () => {
      mockGetAuthToken.mockResolvedValue(null);
      await expect(getSales()).rejects.toThrow(
        "Session Anda telah berakhir, silakan login kembali",
      );
    });

    it("throws on 401 response", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 401,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(getSales()).rejects.toThrow(
        "Session Anda telah berakhir, silakan login kembali",
      );
    });

    it("throws on 404 response", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(getSales()).rejects.toThrow("Sale tidak ditemukan");
    });

    it("throws on 500 response", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 500,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(getSales()).rejects.toThrow(
        "Kesalahan server, coba lagi nanti",
      );
    });
  });

  describe("getSaleById", () => {
    it("fetches sale by id", async () => {
      const mockData = { _id: "1", totalHarga: 100 };
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockData),
      } as Response);

      const result = await getSaleById("1");
      expect(mockFetch).toHaveBeenCalledWith(`${BASE}/1`, expect.any(Object));
      expect(result).toEqual(mockData);
    });
  });

  describe("createSale", () => {
    const payload = { customerId: "cust1", productId: "prod1", jumlah: 5 };

    it("creates a sale successfully", async () => {
      const mockData = { _id: "1", totalHarga: 500 };
      mockFetch.mockResolvedValue({
        ok: true,
        status: 201,
        json: () => Promise.resolve(mockData),
      } as Response);

      const result = await createSale(payload);
      expect(mockFetch).toHaveBeenCalledWith(`${BASE}`, {
        method: "POST",
        headers: expect.any(Object),
        body: JSON.stringify(payload),
      });
      expect(result).toEqual(mockData);
    });

    it("throws when status is not 201", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ message: "Stock tidak cukup" }),
      } as Response);
      await expect(createSale(payload)).rejects.toThrow("Stock tidak cukup");
    });
  });

  describe("updateSale", () => {
    it("updates a sale successfully", async () => {
      const mockData = { _id: "1", totalHarga: 600 };
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockData),
      } as Response);

      const result = await updateSale("1", { jumlah: 6 });
      expect(mockFetch).toHaveBeenCalledWith(`${BASE}/1`, {
        method: "PUT",
        headers: expect.any(Object),
        body: JSON.stringify({ jumlah: 6 }),
      });
      expect(result).toEqual(mockData);
    });
  });

  describe("deleteSale", () => {
    it("deletes a sale successfully", async () => {
      const mockData = { success: true, message: "Deleted" };
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockData),
      } as Response);

      const result = await deleteSale("1");
      expect(mockFetch).toHaveBeenCalledWith(`${BASE}/1`, {
        method: "DELETE",
        headers: expect.any(Object),
      });
      expect(result).toEqual(mockData);
    });

    it("throws on 404", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(deleteSale("1")).rejects.toThrow("Sale tidak ditemukan");
    });
  });
});

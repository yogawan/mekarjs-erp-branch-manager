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
  createProduct,
  deleteProduct,
  getProductById,
  getProducts,
  updateProduct,
} from "@/lib/actions/product";

const BASE = "https://api.test.com/api/branch-manager/product";

describe("product actions", () => {
  describe("getProducts", () => {
    it("fetches products without filters", async () => {
      const mockData = { success: true, data: [] };
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockData),
      } as Response);

      const result = await getProducts();
      expect(mockFetch).toHaveBeenCalledWith(`${BASE}`, expect.any(Object));
      expect(result).toEqual(mockData);
    });

    it("fetches products with cabangId filter", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as Response);
      await getProducts({ cabangId: "branch1" });
      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}?cabangId=branch1`,
        expect.any(Object),
      );
    });

    it("throws when no auth token", async () => {
      mockGetAuthToken.mockResolvedValue(null);
      await expect(getProducts()).rejects.toThrow(
        "Session Anda telah berakhir, silakan login kembali",
      );
    });

    it("throws on 404", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(getProducts()).rejects.toThrow("Product tidak ditemukan");
    });
  });

  describe("getProductById", () => {
    it("fetches product by id", async () => {
      const mockData = { _id: "1", nama: "Produk A" };
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockData),
      } as Response);

      const result = await getProductById("1");
      expect(mockFetch).toHaveBeenCalledWith(`${BASE}/1`, expect.any(Object));
      expect(result).toEqual(mockData);
    });
  });

  describe("createProduct", () => {
    const payload = {
      nama: "Produk A",
      kodeSku: "SKU001",
      deskripsi: "Deskripsi",
      satuan: "pcs",
      hargaJual: 10000,
      aktif: true,
      cabangId: "branch1",
    };

    it("creates product successfully", async () => {
      const mockData = { _id: "1", ...payload };
      mockFetch.mockResolvedValue({
        ok: true,
        status: 201,
        json: () => Promise.resolve(mockData),
      } as Response);

      const result = await createProduct(payload);
      expect(result).toEqual(mockData);
    });

    it("throws on 400 validation error", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(createProduct(payload)).rejects.toThrow();
    });
  });

  describe("updateProduct", () => {
    const payload = {
      nama: "Updated",
      kodeSku: "SKU001",
      deskripsi: "Updated",
      satuan: "pcs",
      hargaJual: 15000,
      aktif: true,
      cabangId: "branch1",
    };

    it("updates product successfully", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ _id: "1", ...payload }),
      } as Response);

      const result = await updateProduct("1", payload);
      expect(result).toEqual({ _id: "1", ...payload });
    });
  });

  describe("deleteProduct", () => {
    it("deletes product successfully", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      } as Response);

      const result = await deleteProduct("1");
      expect(result).toEqual({ success: true });
    });
  });
});

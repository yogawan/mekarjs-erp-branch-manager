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
  createSupplier,
  deleteSupplier,
  getSupplierById,
  getSuppliers,
  updateSupplier,
} from "@/lib/actions/supplier";

const BASE = "https://api.test.com/api/branch-manager/supplier";

describe("supplier actions", () => {
  describe("getSuppliers", () => {
    it("fetches suppliers without filters", async () => {
      const mockData = { success: true, data: [] };
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockData),
      } as Response);

      const result = await getSuppliers();
      expect(mockFetch).toHaveBeenCalledWith(`${BASE}`, expect.any(Object));
      expect(result).toEqual(mockData);
    });

    it("passes isActive filter", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as Response);
      await getSuppliers({ isActive: true });
      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}?isActive=true`,
        expect.any(Object),
      );
    });

    it("throws when no token", async () => {
      mockGetAuthToken.mockResolvedValue(null);
      await expect(getSuppliers()).rejects.toThrow(
        "Session Anda telah berakhir, silakan login kembali",
      );
    });

    it("throws on 404", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(getSuppliers()).rejects.toThrow("Supplier tidak ditemukan");
    });
  });

  describe("getSupplierById", () => {
    it("fetches supplier by id", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ _id: "1" }),
      } as Response);

      const result = await getSupplierById("1");
      expect(result).toEqual({ _id: "1" });
    });
  });

  describe("createSupplier", () => {
    it("creates supplier with required fields only", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 201,
        json: () => Promise.resolve({ _id: "1", namaPerusahaan: "PT ABC" }),
      } as Response);

      const result = await createSupplier({ namaPerusahaan: "PT ABC" });
      expect(result).toEqual({ _id: "1", namaPerusahaan: "PT ABC" });
    });

    it("creates supplier with all optional fields", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 201,
        json: () => Promise.resolve({ _id: "1" }),
      } as Response);

      const result = await createSupplier({
        namaPerusahaan: "PT ABC",
        email: "abc@test.com",
        kontak: "081234",
      });
      expect(result).toEqual({ _id: "1" });
    });

    it("throws when not 201", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(
        createSupplier({ namaPerusahaan: "PT ABC" }),
      ).rejects.toThrow();
    });
  });

  describe("updateSupplier", () => {
    it("updates supplier partially", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ _id: "1", namaPerusahaan: "Updated" }),
      } as Response);

      const result = await updateSupplier("1", {
        namaPerusahaan: "Updated",
      });
      expect(result).toEqual({ _id: "1", namaPerusahaan: "Updated" });
    });

    it("throws on failed update", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(
        updateSupplier("1", { namaPerusahaan: "X" }),
      ).rejects.toThrow("Supplier tidak ditemukan");
    });
  });

  describe("deleteSupplier", () => {
    it("deletes supplier successfully", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ success: true }),
      } as Response);

      const result = await deleteSupplier("1");
      expect(result).toEqual({ success: true });
    });
  });
});

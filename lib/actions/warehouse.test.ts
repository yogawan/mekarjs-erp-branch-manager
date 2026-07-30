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
  createWarehouse,
  deleteWarehouse,
  getWarehouseById,
  getWarehouses,
  updateWarehouse,
} from "@/lib/actions/warehouse";

const BASE = "https://api.test.com/api/branch-manager/warehouse";

describe("warehouse actions", () => {
  describe("getWarehouses", () => {
    it("fetches warehouses", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      const result = await getWarehouses();
      expect(result).toEqual({ data: [] });
      expect(mockFetch).toHaveBeenCalledWith(`${BASE}`, expect.any(Object));
    });

    it("throws on null response data", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(null),
      } as Response);
      await expect(getWarehouses()).rejects.toThrow(
        "Format respons tidak valid dari server",
      );
    });

    it("throws on 404", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(getWarehouses()).rejects.toThrow(
        "Warehouse tidak ditemukan",
      );
    });
  });

  describe("createWarehouse", () => {
    const payload = {
      nama: "Gudang A",
      kode: "GDG-A",
      alamat: "Jl. Test",
      deskripsi: "Gudang utama",
    };

    it("creates warehouse", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 201,
        json: () => Promise.resolve({ _id: "1" }),
      } as Response);

      const result = await createWarehouse(payload);
      expect(result).toEqual({ _id: "1" });
    });

    it("throws on 400", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(createWarehouse(payload)).rejects.toThrow();
    });
  });

  describe("getWarehouseById", () => {
    it("fetches by id", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ _id: "1" }),
      } as Response);
      expect(await getWarehouseById("1")).toEqual({ _id: "1" });
    });
  });

  describe("updateWarehouse", () => {
    it("updates warehouse", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ _id: "1", nama: "Updated" }),
      } as Response);

      const result = await updateWarehouse("1", {
        nama: "Updated",
        kode: "GDG-B",
        alamat: "Jl. New",
        deskripsi: "Updated desc",
      });
      expect(result).toEqual({ _id: "1", nama: "Updated" });
    });
  });

  describe("deleteWarehouse", () => {
    it("deletes warehouse", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      } as Response);
      expect(await deleteWarehouse("1")).toEqual({ success: true });
    });
  });
});

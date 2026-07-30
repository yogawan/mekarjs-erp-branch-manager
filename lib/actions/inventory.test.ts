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
  createInventory,
  deleteInventory,
  getInventories,
  getInventoryById,
  updateInventory,
} from "@/lib/actions/inventory";

const BASE = "https://api.test.com/api/branch-manager/inventory";

describe("inventory actions", () => {
  describe("getInventories", () => {
    it("fetches inventories", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      const result = await getInventories();
      expect(result).toEqual({ data: [] });
    });

    it("throws on 401", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 401,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(getInventories()).rejects.toThrow();
    });
  });

  describe("createInventory", () => {
    it("creates inventory with required fields", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 201,
        json: () => Promise.resolve({ _id: "1" }),
      } as Response);

      const result = await createInventory({
        produkId: "prod1",
        gudangId: "gud1",
      });
      expect(result).toEqual({ _id: "1" });
    });

    it("creates inventory with optional fields", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 201,
        json: () => Promise.resolve({ _id: "1" }),
      } as Response);

      await createInventory({
        produkId: "prod1",
        gudangId: "gud1",
        jumlah: 100,
        stokMinimum: 10,
      });
      expect(mockFetch).toHaveBeenCalledWith(
        BASE,
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({
            produkId: "prod1",
            gudangId: "gud1",
            jumlah: 100,
            stokMinimum: 10,
          }),
        }),
      );
    });

    it("throws on duplicate combination", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ message: "Duplicate combination" }),
      } as Response);
      await expect(
        createInventory({ produkId: "1", gudangId: "1" }),
      ).rejects.toThrow(
        "Kombinasi produk dan gudang sudah ada, silakan pilih kombinasi lain",
      );
    });
  });

  describe("getInventoryById", () => {
    it("fetches by id", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ _id: "1" }),
      } as Response);
      expect(await getInventoryById("1")).toEqual({ _id: "1" });
    });
  });

  describe("updateInventory", () => {
    it("updates inventory", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ _id: "1", jumlah: 200 }),
      } as Response);

      const result = await updateInventory("1", { jumlah: 200 });
      expect(result).toEqual({ _id: "1", jumlah: 200 });
    });
  });

  describe("deleteInventory", () => {
    it("deletes inventory", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      } as Response);

      expect(await deleteInventory("1")).toEqual({ success: true });
    });
  });
});

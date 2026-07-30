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
  createInventoryMovement,
  deleteInventoryMovement,
  getInventoryMovementById,
  getInventoryMovements,
  updateInventoryMovement,
} from "@/lib/actions/inventoryMovement";

const _BASE = "https://api.test.com/api/branch-manager/inventory-movement";

describe("inventoryMovement actions", () => {
  describe("getInventoryMovements", () => {
    it("fetches movements", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      const result = await getInventoryMovements();
      expect(result).toEqual({ data: [] });
    });

    it("throws on null response data", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(null),
      } as Response);
      await expect(getInventoryMovements()).rejects.toThrow(
        "Format respons tidak valid dari server",
      );
    });

    it("throws on 401", async () => {
      mockGetAuthToken.mockResolvedValue(null);
      await expect(getInventoryMovements()).rejects.toThrow(
        "Session Anda telah berakhir, silakan login kembali",
      );
    });
  });

  describe("createInventoryMovement", () => {
    it("creates MASUK movement with validation", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 201,
        json: () => Promise.resolve({ _id: "1" }),
      } as Response);

      const result = await createInventoryMovement({
        produkId: "prod1",
        tipe: "MASUK",
        jumlah: 10,
        gudangId: "gud1",
      });
      expect(result).toEqual({ _id: "1" });
    });

    it("validates required fields for MASUK", async () => {
      await expect(
        createInventoryMovement({
          produkId: "prod1",
          tipe: "MASUK",
          jumlah: 10,
        } as never),
      ).rejects.toThrow("gudangId wajib");
    });

    it("validates required fields for TRANSFER", async () => {
      await expect(
        createInventoryMovement({
          produkId: "prod1",
          tipe: "TRANSFER",
          jumlah: 10,
          gudangAsalId: "gud1",
        } as never),
      ).rejects.toThrow("gudangTujuanId wajib");
    });

    it("validates same source and destination for TRANSFER", async () => {
      await expect(
        createInventoryMovement({
          produkId: "prod1",
          tipe: "TRANSFER",
          jumlah: 10,
          gudangAsalId: "gud1",
          gudangTujuanId: "gud1",
        }),
      ).rejects.toThrow("Gudang asal dan tujuan tidak boleh sama");
    });

    it("validates jumlah > 0", async () => {
      await expect(
        createInventoryMovement({
          produkId: "prod1",
          tipe: "MASUK",
          jumlah: 0,
          gudangId: "gud1",
        }),
      ).rejects.toThrow("jumlah wajib dan harus lebih besar dari 0");
    });
  });

  describe("getInventoryMovementById", () => {
    it("fetches by id", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ _id: "1" }),
      } as Response);
      expect(await getInventoryMovementById("1")).toEqual({ _id: "1" });
    });
  });

  describe("updateInventoryMovement", () => {
    it("updates movement with validation", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ _id: "1", jumlah: 20 }),
      } as Response);

      const result = await updateInventoryMovement("1", {
        produkId: "prod1",
        tipe: "MASUK",
        jumlah: 20,
        gudangId: "gud1",
      });
      expect(result).toEqual({ _id: "1", jumlah: 20 });
    });
  });

  describe("deleteInventoryMovement", () => {
    it("deletes movement", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      } as Response);

      expect(await deleteInventoryMovement("1")).toEqual({ success: true });
    });

    it("throws on 404 for delete context", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(deleteInventoryMovement("1")).rejects.toThrow(
        "Mutasi stok tidak ditemukan",
      );
    });
  });
});

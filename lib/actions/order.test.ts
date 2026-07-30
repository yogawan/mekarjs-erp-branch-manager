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
  getOrderById,
  getOrders,
  updateOrderStatus,
} from "@/lib/actions/order";

const BASE = "https://api.test.com/api/branch-manager/order-customer";

describe("order actions", () => {
  describe("getOrders", () => {
    it("fetches orders without filters", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      const result = await getOrders();
      expect(mockFetch).toHaveBeenCalledWith(`${BASE}`, expect.any(Object));
      expect(result).toEqual({ data: [] });
    });

    it("fetches orders with filters", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      await getOrders({ orderStatus: "diproses", page: 1, limit: 10 });
      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}?orderStatus=diproses&page=1&limit=10`,
        expect.any(Object),
      );
    });

    it("throws on 404", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(getOrders()).rejects.toThrow("Order tidak ditemukan");
    });
  });

  describe("getOrderById", () => {
    it("fetches order by id", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ _id: "1" }),
      } as Response);

      const result = await getOrderById("1");
      expect(mockFetch).toHaveBeenCalledWith(`${BASE}/1`, expect.any(Object));
      expect(result).toEqual({ _id: "1" });
    });
  });

  describe("updateOrderStatus", () => {
    it("updates with valid status", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ _id: "1", orderStatus: "selesai" }),
      } as Response);

      const result = await updateOrderStatus("1", "selesai");
      expect(result).toEqual({ _id: "1", orderStatus: "selesai" });
    });

    it("throws on invalid status", async () => {
      await expect(
        updateOrderStatus("1", "invalid_status" as never),
      ).rejects.toThrow("Status order tidak valid");
    });

    it("throws on non-200 status", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(updateOrderStatus("1", "selesai")).rejects.toThrow();
    });
  });
});

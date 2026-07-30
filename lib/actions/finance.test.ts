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
  getFinanceAnalytics,
  getFinanceCashflow,
  getFinanceExpenses,
  getFinanceIncome,
  getFinanceOverview,
  getFinancePayments,
} from "@/lib/actions/finance";

const BASE = "https://api.test.com/api/branch-manager/finance";

describe("finance actions", () => {
  describe("getFinanceOverview", () => {
    it("fetches overview without date range", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: {} }),
      } as Response);

      const result = await getFinanceOverview();
      expect(result).toEqual({ data: {} });
      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}?type=overview`,
        expect.any(Object),
      );
    });

    it("fetches overview with date range", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: {} }),
      } as Response);

      await getFinanceOverview("2024-01-01", "2024-12-31");
      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}?type=overview&startDate=2024-01-01&endDate=2024-12-31`,
        expect.any(Object),
      );
    });

    it("throws on 401", async () => {
      mockGetAuthToken.mockResolvedValue(null);
      await expect(getFinanceOverview()).rejects.toThrow(
        "Session Anda telah berakhir, silakan login kembali",
      );
    });
  });

  describe("getFinanceCashflow", () => {
    it("fetches cashflow", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      await getFinanceCashflow();
      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}?type=cashflow`,
        expect.any(Object),
      );
    });
  });

  describe("getFinancePayments", () => {
    it("fetches payments", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      await getFinancePayments("2024-06-01");
      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}?type=payments&startDate=2024-06-01`,
        expect.any(Object),
      );
    });
  });

  describe("getFinanceIncome", () => {
    it("fetches income", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      await getFinanceIncome();
      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}?type=income`,
        expect.any(Object),
      );
    });

    it("throws on server error", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 500,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(getFinanceIncome()).rejects.toThrow(
        "Kesalahan server, coba lagi nanti",
      );
    });
  });

  describe("getFinanceExpenses", () => {
    it("fetches expenses", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      await getFinanceExpenses();
      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}?type=expenses`,
        expect.any(Object),
      );
    });
  });

  describe("getFinanceAnalytics", () => {
    it("fetches analytics with defaults", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      await getFinanceAnalytics();
      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}/analytics?timeframe=30d&groupBy=month&timezone=Asia%2FJakarta`,
        expect.any(Object),
      );
    });

    it("fetches analytics with custom params", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      await getFinanceAnalytics("7d", "day", "UTC");
      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}/analytics?timeframe=7d&groupBy=day&timezone=UTC`,
        expect.any(Object),
      );
    });
  });
});

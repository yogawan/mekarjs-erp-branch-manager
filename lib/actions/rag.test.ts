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
  getBranchRagContext,
  getEmployeeRagContext,
  getInventoryRagContext,
  getProductRagContext,
  getSalesRagContext,
  getSummaryRagContext,
  getSupplierRagContext,
  getTransactionRagContext,
  RagActionError,
} from "@/lib/actions/rag";

const BASE = "https://api.test.com/api/rag";

describe("rag actions", () => {
  describe("getBranchRagContext", () => {
    it("fetches branch RAG context without filters", async () => {
      const mockData = {
        success: true,
        entity: "branch",
        context: "## DATA CABANG",
        metadata: {
          totalRecords: 5,
          filteredRecords: 5,
          generatedAt: "2026-10-25T10:30:00.000Z",
          filters: {},
        },
        data: [],
      };
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockData),
      } as Response);

      const result = await getBranchRagContext();

      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}/branch`,
        expect.objectContaining({
          method: "GET",
          headers: expect.objectContaining({
            Authorization: "Bearer test-token",
          }),
        }),
      );
      expect(result).toEqual(mockData);
    });

    it("serializes isActive boolean filter as a string", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      await getBranchRagContext({ isActive: true });

      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}/branch?isActive=true`,
        expect.any(Object),
      );
    });
  });

  describe("getEmployeeRagContext", () => {
    it("builds query string from common and entity-specific filters", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      await getEmployeeRagContext({
        status: "aktif",
        search: "budi",
        limit: 10,
        page: 1,
      });

      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}/employee?search=budi&page=1&limit=10&status=aktif`,
        expect.any(Object),
      );
    });
  });

  describe("getProductRagContext", () => {
    it("serializes a false aktif filter instead of dropping it", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      await getProductRagContext({ aktif: false });

      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}/product?aktif=false`,
        expect.any(Object),
      );
    });
  });

  describe("getInventoryRagContext", () => {
    it("sends stokRendah filter", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      await getInventoryRagContext({ stokRendah: true });

      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}/inventory?stokRendah=true`,
        expect.any(Object),
      );
    });
  });

  describe("getSalesRagContext", () => {
    it("sends date range filters", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      await getSalesRagContext({
        tanggalMulai: "2026-10-01",
        tanggalAkhir: "2026-10-25",
      });

      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}/sales?tanggalMulai=2026-10-01&tanggalAkhir=2026-10-25`,
        expect.any(Object),
      );
    });
  });

  describe("getTransactionRagContext", () => {
    it("sends payment and order status filters", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      await getTransactionRagContext({
        paymentStatus: "settlement",
        orderStatus: "selesai",
      });

      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}/transaction?paymentStatus=settlement&orderStatus=selesai`,
        expect.any(Object),
      );
    });
  });

  describe("getSupplierRagContext", () => {
    it("fetches supplier RAG context with isActive filter", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      await getSupplierRagContext({ isActive: true });

      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}/supplier?isActive=true`,
        expect.any(Object),
      );
    });
  });

  describe("getSummaryRagContext", () => {
    it("fetches summary without any query params", async () => {
      const mockData = {
        success: true,
        entity: "summary",
        context: "# KONTEKS SISTEM ERP MEKARJS",
        metadata: {
          totalRecords: 603,
          filteredRecords: 603,
          generatedAt: "2026-10-25T10:30:00.000Z",
          filters: {},
          breakdown: {
            branches: { total: 5, active: 4 },
          },
        },
      };
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockData),
      } as Response);

      const result = await getSummaryRagContext();

      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}/summary`,
        expect.any(Object),
      );
      expect(result).toEqual(mockData);
    });
  });

  describe("error handling", () => {
    it("throws when no auth token is available", async () => {
      mockGetAuthToken.mockResolvedValue(null);

      await expect(getBranchRagContext()).rejects.toThrow(
        "Session Anda telah berakhir, silakan login kembali",
      );
    });

    it("surfaces the backend message on 403", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 403,
        json: () =>
          Promise.resolve({
            success: false,
            message: "Khusus role owner dan branch-manager",
          }),
      } as Response);

      await expect(getEmployeeRagContext()).rejects.toThrow(
        "Khusus role owner dan branch-manager",
      );
    });

    it("surfaces the backend error field on 500", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 500,
        json: () =>
          Promise.resolve({
            success: false,
            entity: "summary",
            error: "Database connection failed",
          }),
      } as Response);

      await expect(getSummaryRagContext()).rejects.toThrow(
        "Database connection failed",
      );
    });

    it("attaches status and entity to RagActionError", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 405,
        json: () => Promise.resolve({}),
      } as Response);

      try {
        await getProductRagContext();
        throw new Error("expected getProductRagContext to throw");
      } catch (error) {
        expect(error).toBeInstanceOf(RagActionError);
        expect((error as RagActionError).status).toBe(405);
        expect((error as RagActionError).entity).toBe("product");
      }
    });
  });
});

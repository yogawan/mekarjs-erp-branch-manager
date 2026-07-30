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
  createCustomer,
  deleteCustomer,
  getCustomerById,
  getCustomers,
  updateCustomerStatus,
} from "@/lib/actions/customer";

const BASE = "https://api.test.com/api/branch-manager/customers";

describe("customer actions", () => {
  describe("getCustomers", () => {
    it("fetches customers without filters", async () => {
      const mockData = { success: true, data: [] };
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockData),
      } as Response);

      const result = await getCustomers();
      expect(result).toEqual(mockData);
      expect(mockFetch).toHaveBeenCalledWith(`${BASE}`, expect.any(Object));
    });

    it("fetches customers with isActive filter", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as Response);
      await getCustomers({ isActive: true });
      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}?isActive=true`,
        expect.any(Object),
      );
    });

    it("fetches customers with nama filter", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as Response);
      await getCustomers({ nama: "Budi" });
      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}?nama=Budi`,
        expect.any(Object),
      );
    });

    it("throws when token is missing", async () => {
      mockGetAuthToken.mockResolvedValue(null);
      await expect(getCustomers()).rejects.toThrow(
        "Session Anda telah berakhir, silakan login kembali",
      );
    });
  });

  describe("getCustomerById", () => {
    it("fetches customer by id", async () => {
      const mockData = { _id: "1", nama: "Budi" };
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockData),
      } as Response);

      const result = await getCustomerById("1");
      expect(result).toEqual(mockData);
    });

    it("throws on 404", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(getCustomerById("1")).rejects.toThrow(
        "Customer tidak ditemukan",
      );
    });
  });

  describe("createCustomer", () => {
    const payload = {
      nama: "Budi",
      email: "budi@test.com",
      password: "pass123",
      alamat: "Jl. Test",
    };

    it("creates customer successfully (201)", async () => {
      const mockData = { _id: "1", nama: "Budi" };
      mockFetch.mockResolvedValue({
        ok: true,
        status: 201,
        json: () => Promise.resolve(mockData),
      } as Response);

      const result = await createCustomer(payload);
      expect(result).toEqual(mockData);
    });

    it("throws on duplicate email (400 + email in message)", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ message: "Email sudah terdaftar" }),
      } as Response);
      await expect(createCustomer(payload)).rejects.toThrow(
        "Email sudah terdaftar atau format tidak valid",
      );
    });
  });

  describe("updateCustomerStatus", () => {
    it("updates customer status successfully", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ _id: "1", isActive: false }),
      } as Response);

      const result = await updateCustomerStatus("1", { isActive: false });
      expect(result).toEqual({ _id: "1", isActive: false });
    });

    it("throws on non-200 status", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(
        updateCustomerStatus("1", { isActive: false }),
      ).rejects.toThrow();
    });
  });

  describe("deleteCustomer", () => {
    it("deletes customer successfully", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ success: true }),
      } as Response);

      const result = await deleteCustomer("1");
      expect(result).toEqual({ success: true });
    });

    it("throws on 404", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(deleteCustomer("1")).rejects.toThrow(
        "Customer tidak ditemukan",
      );
    });
  });
});

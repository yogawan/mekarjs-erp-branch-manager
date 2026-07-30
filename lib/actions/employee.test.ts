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
  createEmployee,
  deleteEmployee,
  getEmployeeById,
  getEmployees,
  updateEmployee,
} from "@/lib/actions/employee";

const BASE = "https://api.test.com/api/branch-manager/employee";

describe("employee actions", () => {
  describe("getEmployees", () => {
    it("fetches employees without cabangId", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      const result = await getEmployees();
      expect(result).toEqual({ data: [] });
      expect(mockFetch).toHaveBeenCalledWith(`${BASE}`, expect.any(Object));
    });

    it("fetches employees with cabangId", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as Response);

      await getEmployees("branch1");
      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}?cabangId=branch1`,
        expect.any(Object),
      );
    });

    it("throws on 404", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(getEmployees()).rejects.toThrow("Karyawan tidak ditemukan");
    });
  });

  describe("createEmployee", () => {
    const validInput = {
      cabangId: "branch1",
      nama: "John Doe",
      email: "john@test.com",
      telepon: "081234",
      alamat: "Jl. Test",
      gaji: 5000000,
      tanggalMasuk: "2024-01-01",
      status: "AKTIF" as const,
    };

    it("creates employee with valid input", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 201,
        json: () => Promise.resolve({ _id: "1" }),
      } as Response);

      const result = await createEmployee(validInput);
      expect(result).toEqual({ _id: "1" });
    });

    it("validates required fields", async () => {
      await expect(
        createEmployee({ cabangId: "", nama: "", email: "" }),
      ).rejects.toThrow("Cabang, nama, dan email wajib diisi");
    });

    it("trims string inputs", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 201,
        json: () => Promise.resolve({ _id: "1" }),
      } as Response);

      await createEmployee({
        ...validInput,
        nama: "  John  ",
        email: " john@test.com ",
      });

      const body = JSON.parse(mockFetch.mock.calls[0][1].body);
      expect(body.nama).toBe("John");
      expect(body.email).toBe("john@test.com");
    });

    it("throws on 400 validation error with context create", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ message: "Email sudah terdaftar" }),
      } as Response);
      await expect(createEmployee(validInput)).rejects.toThrow(
        "Email sudah terdaftar",
      );
    });
  });

  describe("getEmployeeById", () => {
    it("fetches by id", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ _id: "1" }),
      } as Response);
      expect(await getEmployeeById("1")).toEqual({ _id: "1" });
    });
  });

  describe("updateEmployee", () => {
    it("updates employee with normalized data", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ _id: "1", nama: "Updated" }),
      } as Response);

      const result = await updateEmployee("1", {
        cabangId: "branch1",
        nama: "Updated",
        email: "updated@test.com",
      });
      expect(result).toEqual({ _id: "1", nama: "Updated" });
    });

    it("validates required fields on update", async () => {
      await expect(
        updateEmployee("1", { cabangId: "", nama: "", email: "" }),
      ).rejects.toThrow("Cabang, nama, dan email wajib diisi");
    });
  });

  describe("deleteEmployee", () => {
    it("deletes employee", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      } as Response);

      expect(await deleteEmployee("1")).toEqual({ success: true });
    });

    it("throws on 404 for delete context", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(deleteEmployee("1")).rejects.toThrow(
        "Karyawan tidak ditemukan",
      );
    });
  });
});

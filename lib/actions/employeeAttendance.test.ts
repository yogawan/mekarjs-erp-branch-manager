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
  createEmployeeAttendance,
  deleteEmployeeAttendance,
  getEmployeeAttendanceById,
  getEmployeeAttendances,
} from "@/lib/actions/employeeAttendance";

const BASE = "https://api.test.com/api/branch-manager/employee-attendance";

const makeAttendanceEntity = () => ({
  _id: "att1",
  cabangId: {
    _id: "branch1",
    namaCabang: "Cabang A",
    kodeCabang: "CBG-A",
  },
  employeeId: {
    _id: "emp1",
    nama: "John",
    email: "john@test.com",
    status: "AKTIF",
    cabangId: "branch1",
  },
  tanggal: "2024-01-15T00:00:00.000Z",
  hari: "Senin",
  status: "HADIR",
  dibuatOleh: "manager1",
  createdAt: "2024-01-15T00:00:00.000Z",
  updatedAt: "2024-01-15T00:00:00.000Z",
});

const makeListResponse = () => ({
  success: true,
  data: [makeAttendanceEntity()],
  pagination: {
    page: 1,
    limit: 10,
    total: 1,
    totalPages: 1,
  },
});

describe("employeeAttendance actions", () => {
  describe("getEmployeeAttendances", () => {
    it("fetches attendance list without filters", async () => {
      const listData = makeListResponse();
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(listData),
      } as Response);

      const result = await getEmployeeAttendances();
      expect(result).toEqual(listData);
      expect(mockFetch).toHaveBeenCalledWith(`${BASE}`, expect.any(Object));
    });

    it("fetches attendance list with filters", async () => {
      const listData = makeListResponse();
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(listData),
      } as Response);

      await getEmployeeAttendances({
        cabangId: "branch1",
        status: "HADIR",
        page: 1,
        limit: 10,
      });
      expect(mockFetch).toHaveBeenCalledWith(
        `${BASE}?cabangId=branch1&status=HADIR&page=1&limit=10`,
        expect.any(Object),
      );
    });

    it("throws custom error when no token", async () => {
      mockGetAuthToken.mockResolvedValue(null);
      await expect(getEmployeeAttendances()).rejects.toThrow(
        "Session Anda telah berakhir, silakan login kembali",
      );
    });

    it("throws on invalid response format", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: false }),
      } as Response);
      await expect(getEmployeeAttendances()).rejects.toThrow(
        "Response format tidak valid dari server",
      );
    });
  });

  describe("getEmployeeAttendanceById", () => {
    it("fetches attendance by id", async () => {
      const detailData = {
        success: true,
        data: makeAttendanceEntity(),
      };
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(detailData),
      } as Response);

      const result = await getEmployeeAttendanceById("att1");
      expect(result).toEqual(detailData);
    });

    it("throws on 400 for detail", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(getEmployeeAttendanceById("invalid")).rejects.toThrow(
        "ID absensi tidak valid",
      );
    });
  });

  describe("createEmployeeAttendance", () => {
    it("creates attendance successfully", async () => {
      const createData = {
        success: true,
        data: makeAttendanceEntity(),
      };
      mockFetch.mockResolvedValue({
        ok: true,
        status: 201,
        json: () => Promise.resolve(createData),
      } as Response);

      const result = await createEmployeeAttendance({
        employeeId: "emp1",
        cabangId: "branch1",
        tanggal: "2024-01-15",
        status: "HADIR",
      });
      expect(result).toEqual(createData);
    });

    it("throws on 409 conflict", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 409,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(
        createEmployeeAttendance({
          employeeId: "emp1",
          cabangId: "branch1",
          tanggal: "2024-01-15",
          status: "HADIR",
        }),
      ).rejects.toThrow("Absensi untuk karyawan pada tanggal ini sudah ada");
    });
  });

  describe("deleteEmployeeAttendance", () => {
    it("deletes attendance", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            success: true,
            message: "Deleted successfully",
          }),
      } as Response);

      const result = await deleteEmployeeAttendance("att1");
      expect(result).toEqual({
        success: true,
        message: "Deleted successfully",
      });
    });

    it("throws on 404 delete context", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(deleteEmployeeAttendance("1")).rejects.toThrow();
    });
  });
});

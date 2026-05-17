"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type {
  CreateEmployeeAttendanceInput,
  EmployeeAttendanceBranch,
  EmployeeAttendanceDeleteResponse,
  EmployeeAttendanceDetailResponse,
  EmployeeAttendanceEmployee,
  EmployeeAttendanceEntity,
  EmployeeAttendanceListResponse,
  EmployeeAttendanceMutationResponse,
  EmployeeAttendancePagination,
  GetEmployeeAttendancesFilters,
} from "@/types/employeeAttendance";
import { getAuthToken } from "./auth";

type EmployeeAttendanceOperation = "list" | "detail" | "create" | "delete";

type EmployeeAttendanceErrorBody = {
  message?: string;
};

class EmployeeAttendanceActionError extends Error {
  status: number;
  operation: EmployeeAttendanceOperation;

  constructor(
    status: number,
    operation: EmployeeAttendanceOperation,
    message: string,
  ) {
    super(message);
    this.name = "EmployeeAttendanceActionError";
    this.status = status;
    this.operation = operation;
  }
}

function mapAttendanceErrorMessage(
  status: number,
  body?: EmployeeAttendanceErrorBody,
  operation?: EmployeeAttendanceOperation,
): string {
  if (status === 400) {
    const errorMessage = body?.message?.toLowerCase() || "";

    if (operation === "delete" || operation === "detail") {
      return body?.message || "ID absensi tidak valid";
    }

    if (errorMessage.includes("minggu")) {
      return "Tidak dapat menambahkan absensi pada hari Minggu (libur)";
    }

    if (
      errorMessage.includes("nonaktif") ||
      errorMessage.includes("tidak aktif")
    ) {
      return "Karyawan tidak aktif, absensi ditolak";
    }

    if (errorMessage.includes("libur")) {
      return "Status LIBUR tidak dapat diinput secara manual";
    }

    if (
      errorMessage.includes("checkout") ||
      errorMessage.includes("check-out")
    ) {
      return body?.message || "Waktu check-out tidak valid";
    }

    return body?.message || "Data tidak valid";
  }

  if (status === 401) {
    return "Session Anda telah berakhir, silakan login kembali";
  }

  if (status === 403) {
    return body?.message || "Akses cabang tidak diizinkan";
  }

  if (status === 404) {
    if (operation === "create") {
      return body?.message || "Karyawan tidak ditemukan";
    }

    return body?.message || "Data absensi tidak ditemukan";
  }

  if (status === 405) {
    return "Method tidak diizinkan";
  }

  if (status === 409) {
    return body?.message || "Absensi untuk karyawan pada tanggal ini sudah ada";
  }

  if (status >= 500) {
    return "Kesalahan server, coba lagi nanti";
  }

  return body?.message || "Terjadi kesalahan";
}

async function safeJsonParse(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch (_error) {
    throw new Error("Response format tidak valid dari server");
  }
}

function isEmployeeAttendanceBranch(
  value: unknown,
): value is EmployeeAttendanceBranch {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const branch = value as Record<string, unknown>;

  return (
    typeof branch._id === "string" &&
    typeof branch.namaCabang === "string" &&
    typeof branch.kodeCabang === "string"
  );
}

function isEmployeeAttendanceEmployee(
  value: unknown,
): value is EmployeeAttendanceEmployee {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const employee = value as Record<string, unknown>;

  return (
    typeof employee._id === "string" &&
    typeof employee.nama === "string" &&
    typeof employee.email === "string" &&
    typeof employee.status === "string" &&
    typeof employee.cabangId === "string"
  );
}

function isEmployeeAttendanceEntity(
  value: unknown,
): value is EmployeeAttendanceEntity {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const entity = value as Record<string, unknown>;

  return (
    typeof entity._id === "string" &&
    isEmployeeAttendanceBranch(entity.cabangId) &&
    isEmployeeAttendanceEmployee(entity.employeeId) &&
    typeof entity.tanggal === "string" &&
    typeof entity.hari === "string" &&
    typeof entity.status === "string" &&
    typeof entity.dibuatOleh === "string" &&
    typeof entity.createdAt === "string" &&
    typeof entity.updatedAt === "string"
  );
}

function isEmployeeAttendancePagination(
  value: unknown,
): value is EmployeeAttendancePagination {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const pagination = value as Record<string, unknown>;

  return (
    typeof pagination.page === "number" &&
    typeof pagination.limit === "number" &&
    typeof pagination.total === "number" &&
    typeof pagination.totalPages === "number"
  );
}

function isEmployeeAttendanceListResponse(
  value: unknown,
): value is EmployeeAttendanceListResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const response = value as Record<string, unknown>;

  return (
    typeof response.success === "boolean" &&
    Array.isArray(response.data) &&
    response.data.every((entity) => isEmployeeAttendanceEntity(entity)) &&
    isEmployeeAttendancePagination(response.pagination)
  );
}

function isEmployeeAttendanceMutationResponse(
  value: unknown,
): value is EmployeeAttendanceMutationResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const response = value as Record<string, unknown>;

  return (
    typeof response.success === "boolean" &&
    isEmployeeAttendanceEntity(response.data)
  );
}

function isEmployeeAttendanceDeleteResponse(
  value: unknown,
): value is EmployeeAttendanceDeleteResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const response = value as Record<string, unknown>;

  return (
    typeof response.success === "boolean" &&
    typeof response.message === "string"
  );
}

function isEmployeeAttendanceDetailResponse(
  value: unknown,
): value is EmployeeAttendanceDetailResponse {
  return isEmployeeAttendanceMutationResponse(value);
}

function assertEmployeeAttendanceListResponse(
  value: unknown,
): asserts value is EmployeeAttendanceListResponse {
  if (!isEmployeeAttendanceListResponse(value)) {
    throw new Error("Response format tidak valid dari server");
  }
}

function assertEmployeeAttendanceMutationResponse(
  value: unknown,
): asserts value is EmployeeAttendanceMutationResponse {
  if (!isEmployeeAttendanceMutationResponse(value)) {
    throw new Error("Response format tidak valid dari server");
  }
}

function assertEmployeeAttendanceDeleteResponse(
  value: unknown,
): asserts value is EmployeeAttendanceDeleteResponse {
  if (!isEmployeeAttendanceDeleteResponse(value)) {
    throw new Error("Response format tidak valid dari server");
  }
}

function assertEmployeeAttendanceDetailResponse(
  value: unknown,
): asserts value is EmployeeAttendanceDetailResponse {
  if (!isEmployeeAttendanceDetailResponse(value)) {
    throw new Error("Response format tidak valid dari server");
  }
}

/**
 * Fetches employee attendance records with optional branch, employee, date, status, and pagination filters.
 */
export async function getEmployeeAttendances(
  params?: GetEmployeeAttendancesFilters,
): Promise<EmployeeAttendanceListResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new EmployeeAttendanceActionError(
      401,
      "list",
      "Session Anda telah berakhir, silakan login kembali",
    );
  }

  const urlParams = new URLSearchParams();
  if (params) {
    if (params.cabangId) urlParams.append("cabangId", params.cabangId);
    if (params.employeeId) urlParams.append("employeeId", params.employeeId);
    if (params.tanggalMulai)
      urlParams.append("tanggalMulai", params.tanggalMulai);
    if (params.tanggalSelesai)
      urlParams.append("tanggalSelesai", params.tanggalSelesai);
    if (params.status) urlParams.append("status", params.status);
    if (params.page !== undefined)
      urlParams.append("page", params.page.toString());
    if (params.limit !== undefined)
      urlParams.append("limit", params.limit.toString());
  }

  const queryString = urlParams.toString();
  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/employee-attendance${
      queryString ? `?${queryString}` : ""
    }`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    },
  );

  const responseData = await safeJsonParse(response);

  if (!response.ok) {
    const errorBody =
      typeof responseData === "object" && responseData !== null
        ? (responseData as EmployeeAttendanceErrorBody)
        : undefined;

    throw new EmployeeAttendanceActionError(
      response.status,
      "list",
      mapAttendanceErrorMessage(response.status, errorBody, "list"),
    );
  }

  assertEmployeeAttendanceListResponse(responseData);

  return responseData;
}

/**
 * Fetches a single employee attendance record by its identifier.
 */
export async function getEmployeeAttendanceById(
  id: string,
): Promise<EmployeeAttendanceDetailResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new EmployeeAttendanceActionError(
      401,
      "detail",
      "Session Anda telah berakhir, silakan login kembali",
    );
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/employee-attendance/${id}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    },
  );

  const responseData = await safeJsonParse(response);

  if (!response.ok) {
    const errorBody =
      typeof responseData === "object" && responseData !== null
        ? (responseData as EmployeeAttendanceErrorBody)
        : undefined;

    throw new EmployeeAttendanceActionError(
      response.status,
      "detail",
      mapAttendanceErrorMessage(response.status, errorBody, "detail"),
    );
  }

  assertEmployeeAttendanceDetailResponse(responseData);

  return responseData;
}

/**
 * Creates a new employee attendance record for the selected employee and date.
 */
export async function createEmployeeAttendance(
  data: CreateEmployeeAttendanceInput,
): Promise<EmployeeAttendanceMutationResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new EmployeeAttendanceActionError(
      401,
      "create",
      "Session Anda telah berakhir, silakan login kembali",
    );
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/employee-attendance`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    },
  );

  const responseData = await safeJsonParse(response);

  if (response.status !== 201) {
    const errorBody =
      typeof responseData === "object" && responseData !== null
        ? (responseData as EmployeeAttendanceErrorBody)
        : undefined;

    throw new EmployeeAttendanceActionError(
      response.status,
      "create",
      mapAttendanceErrorMessage(response.status, errorBody, "create"),
    );
  }

  assertEmployeeAttendanceMutationResponse(responseData);

  return responseData;
}

/**
 * Deletes an employee attendance record by its identifier.
 */
export async function deleteEmployeeAttendance(
  id: string,
): Promise<EmployeeAttendanceDeleteResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new EmployeeAttendanceActionError(
      401,
      "delete",
      "Session Anda telah berakhir, silakan login kembali",
    );
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/employee-attendance/${id}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    },
  );

  const responseData = await safeJsonParse(response);

  if (!response.ok) {
    const errorBody =
      typeof responseData === "object" && responseData !== null
        ? (responseData as EmployeeAttendanceErrorBody)
        : undefined;

    throw new EmployeeAttendanceActionError(
      response.status,
      "delete",
      mapAttendanceErrorMessage(response.status, errorBody, "delete"),
    );
  }

  assertEmployeeAttendanceDeleteResponse(responseData);

  return responseData;
}

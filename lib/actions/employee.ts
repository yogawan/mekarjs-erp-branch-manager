"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type {
  EmployeeDetailResponse,
  EmployeesResponse,
} from "@/types/employee";
import { getAuthToken } from "./auth";

type EmployeeErrorBody = {
  message?: string;
};

function mapEmployeeErrorMessage(
  status: number,
  body?: EmployeeErrorBody,
): string {
  if (status === 400) {
    return body?.message || "Data tidak valid";
  }
  if (status === 401)
    return "Session Anda telah berakhir, silakan login kembali";
  if (status === 404) return "Karyawan tidak ditemukan";
  if (status === 405) return "Method tidak diizinkan (endpoint config salah)";
  if (status >= 500) return "Kesalahan server, coba lagi nanti";

  return body?.message || "Terjadi kesalahan";
}

async function safeJsonParse(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch (_error) {
    throw new Error("Response format tidak valid dari server");
  }
}

function toEmployeeErrorBody(value: unknown): EmployeeErrorBody | undefined {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }

  const body = value as Record<string, unknown>;

  return typeof body.message === "string"
    ? { message: body.message }
    : undefined;
}

export async function getEmployees(
  cabangId?: string,
): Promise<EmployeesResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const urlParams = new URLSearchParams();
  if (cabangId) {
    urlParams.append("cabangId", cabangId);
  }

  const queryString = urlParams.toString();

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/employee${queryString ? `?${queryString}` : ""}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    },
  );

  const data = await safeJsonParse(response);

  if (!response.ok) {
    throw new Error(
      mapEmployeeErrorMessage(response.status, toEmployeeErrorBody(data)),
    );
  }

  return data as EmployeesResponse;
}

export async function getEmployeeById(
  id: string,
): Promise<EmployeeDetailResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/employee/${id}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    },
  );

  const data = await safeJsonParse(response);

  if (!response.ok) {
    throw new Error(
      mapEmployeeErrorMessage(response.status, toEmployeeErrorBody(data)),
    );
  }

  return data as EmployeeDetailResponse;
}

export async function deleteEmployee(id: string) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/employee/${id}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    },
  );

  const data = await safeJsonParse(response);

  if (!response.ok) {
    throw new Error(
      mapEmployeeErrorMessage(response.status, toEmployeeErrorBody(data)),
    );
  }

  return data;
}

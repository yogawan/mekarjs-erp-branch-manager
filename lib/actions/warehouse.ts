"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type {
  WarehouseCreateResponse,
  WarehouseDeleteResponse,
  WarehousesResponse,
} from "@/types/warehouse";
import { getAuthToken } from "./auth";

/**
 * Maps HTTP status codes to user-friendly error messages for warehouse operations
 * @param status HTTP status code
 * @param errorBody Optional error response body
 * @param context Optional context for the operation (e.g., "create", "delete")
 */
function mapWarehouseErrorMessage(
  status: number,
  errorBody?: { message?: string } | null,
  _context?: string,
): string {
  if (status === 400) {
    return (
      errorBody?.message ||
      "Validasi gagal. Cek: nama (wajib), kode (wajib), alamat, deskripsi format valid?"
    );
  }
  if (status === 401) {
    return "Session Anda telah berakhir, silakan login kembali";
  }
  if (status === 404) {
    return "Warehouse tidak ditemukan";
  }
  if (status === 405) {
    return "Method tidak diizinkan";
  }
  if (status >= 500) {
    return "Kesalahan server, coba lagi nanti";
  }

  return errorBody?.message || "Terjadi kesalahan";
}

/**
 * Safely parses JSON response with error handling
 */
async function safeJsonParse(response: Response) {
  try {
    return await response.json();
  } catch (_error) {
    throw new Error("Format respons tidak valid dari server");
  }
}

export async function getWarehouses(): Promise<WarehousesResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(`${API_BASE_URL}/api/branch-manager/warehouse`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const data = await safeJsonParse(response);

  if (!response.ok) {
    throw new Error(mapWarehouseErrorMessage(response.status, data, "list"));
  }

  return data;
}

export async function createWarehouse(data: {
  nama: string;
  kode: string;
  alamat: string;
  deskripsi: string;
}): Promise<WarehouseCreateResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(`${API_BASE_URL}/api/branch-manager/warehouse`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const responseData = await safeJsonParse(response);

  if (response.status !== 201) {
    throw new Error(
      mapWarehouseErrorMessage(response.status, responseData, "create"),
    );
  }

  return responseData;
}

export async function deleteWarehouse(
  id: string,
): Promise<WarehouseDeleteResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/warehouse/${id}`,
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
    throw new Error(
      mapWarehouseErrorMessage(response.status, responseData, "delete"),
    );
  }

  return responseData;
}

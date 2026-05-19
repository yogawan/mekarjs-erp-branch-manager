"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type {
  WarehouseCreateResponse,
  WarehouseDeleteResponse,
  WarehouseDetailResponse,
  WarehousePayload,
  WarehousesResponse,
  WarehouseUpdateResponse,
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
  context?: "list" | "detail" | "create" | "update" | "delete",
): string {
  if (status === 400) {
    if (context === "detail") {
      return errorBody?.message || "ID warehouse tidak valid";
    }

    return errorBody?.message || context === "update"
      ? "Data warehouse tidak valid untuk diperbarui"
      : "Validasi gagal. Cek: nama, kode, alamat, dan deskripsi warehouse";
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
async function safeJsonParse<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch (_error) {
    return null;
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

  const data = await safeJsonParse<WarehousesResponse & { message?: string }>(
    response,
  );

  if (!response.ok) {
    throw new Error(mapWarehouseErrorMessage(response.status, data, "list"));
  }

  if (!data) {
    throw new Error("Format respons tidak valid dari server");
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

  const responseData = await safeJsonParse<
    WarehouseCreateResponse & { message?: string }
  >(response);

  if (response.status !== 201) {
    throw new Error(
      mapWarehouseErrorMessage(response.status, responseData, "create"),
    );
  }

  if (!responseData) {
    throw new Error("Format respons tidak valid dari server");
  }

  return responseData;
}

export async function getWarehouseById(
  id: string,
): Promise<WarehouseDetailResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/warehouse/${id}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    },
  );

  const responseData = await safeJsonParse<
    WarehouseDetailResponse & { message?: string }
  >(response);

  if (!response.ok) {
    throw new Error(
      mapWarehouseErrorMessage(response.status, responseData, "detail"),
    );
  }

  if (!responseData) {
    throw new Error("Format respons tidak valid dari server");
  }

  return responseData;
}

export async function updateWarehouse(
  id: string,
  data: WarehousePayload,
): Promise<WarehouseUpdateResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/warehouse/${id}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    },
  );

  const responseData = await safeJsonParse<
    WarehouseUpdateResponse & { message?: string }
  >(response);

  if (!response.ok) {
    throw new Error(
      mapWarehouseErrorMessage(response.status, responseData, "update"),
    );
  }

  if (!responseData) {
    throw new Error("Format respons tidak valid dari server");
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

  const responseData = await safeJsonParse<WarehouseDeleteResponse>(response);

  if (!response.ok) {
    throw new Error(
      mapWarehouseErrorMessage(response.status, responseData, "delete"),
    );
  }

  if (!responseData) {
    throw new Error("Format respons tidak valid dari server");
  }

  return responseData;
}

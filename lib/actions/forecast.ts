"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type {
  InventoryForecastDeleteResponse,
  InventoryForecastDetailResponse,
  InventoryForecastsResponse,
} from "@/types/forecast";
import { getAuthToken } from "./auth";

/**
 * Helper error parser
 */
function mapForecastErrorMessage(
  status: number,
  body?: { message?: string } | null,
): string {
  if (status === 400)
    return (
      body?.message ||
      "Data forecast tidak valid (pastikan produkId dan gudangId ada)"
    );
  if (status === 401)
    return "Session Anda telah berakhir, silakan login kembali";
  if (status === 404) return "Forecast tidak ditemukan";
  if (status === 405) return "Method tidak diizinkan (endpoint config salah)";
  if (status >= 500) return "Kesalahan server, coba lagi nanti";

  return body?.message || "Terjadi kesalahan yang tidak diketahui";
}

async function safeJsonParse(response: Response) {
  try {
    return await response.json();
  } catch (_error) {
    throw new Error("Invalid response format from server");
  }
}

export async function getInventoryForecasts(): Promise<InventoryForecastsResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/inventory-forecast`,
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
    throw new Error(mapForecastErrorMessage(response.status, data));
  }

  return data;
}

export async function createInventoryForecast(data: {
  produkId: string;
  gudangId: string;
  stokSaatIni: number;
  permintaanDiprediksi: number;
  periode?: string;
  tanggalPrediksi?: string;
}) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/inventory-forecast`,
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

  // Warning: Explicitly checking for 201 as per spec
  if (response.status !== 201) {
    throw new Error(mapForecastErrorMessage(response.status, responseData));
  }

  return responseData;
}

export async function getInventoryForecastById(
  id: string,
): Promise<InventoryForecastDetailResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/inventory-forecast/${id}`,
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
    throw new Error(mapForecastErrorMessage(response.status, data));
  }

  return data;
}

export async function deleteInventoryForecast(
  id: string,
): Promise<InventoryForecastDeleteResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/inventory-forecast/${id}`,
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
    throw new Error(mapForecastErrorMessage(response.status, data));
  }

  return data;
}

"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type {
  InventoryForecastCreateResponse,
  InventoryForecastDeleteResponse,
  InventoryForecastDetailResponse,
  InventoryForecastPayload,
  InventoryForecastsResponse,
  InventoryForecastUpdateResponse,
} from "@/types/forecast";
import { getAuthToken } from "./auth";

/**
 * Helper error parser
 */
interface ForecastErrorBody {
  message?: string;
}

function mapForecastErrorMessage(
  status: number,
  body?: ForecastErrorBody | null,
  operation?: "create" | "update",
): string {
  if (status === 400) {
    if (operation === "update") {
      return body?.message || "Data forecast tidak valid untuk diperbarui";
    }

    return (
      body?.message ||
      "Data forecast tidak valid (pastikan produkId, gudangId, stok, dan permintaan diisi)"
    );
  }
  if (status === 401)
    return "Session Anda telah berakhir, silakan login kembali";
  if (status === 404) return "Forecast tidak ditemukan";
  if (status === 405) return "Method tidak diizinkan";
  if (status >= 500) return "Kesalahan server, coba lagi nanti";

  return body?.message || "Terjadi kesalahan yang tidak diketahui";
}

async function safeJsonParse(response: Response): Promise<unknown | null> {
  try {
    return await response.json();
  } catch (_error) {
    return null;
  }
}

function normalizeForecastDate(value?: string) {
  if (!value) {
    return undefined;
  }

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return value;
  }

  return parsedDate.toISOString();
}

function buildForecastPayload(data: Partial<InventoryForecastPayload>) {
  const payload: Partial<InventoryForecastPayload> = {};

  if (data.produkId !== undefined) {
    payload.produkId = data.produkId;
  }

  if (data.gudangId !== undefined) {
    payload.gudangId = data.gudangId;
  }

  if (data.stokSaatIni !== undefined) {
    payload.stokSaatIni = data.stokSaatIni;
  }

  if (data.permintaanDiprediksi !== undefined) {
    payload.permintaanDiprediksi = data.permintaanDiprediksi;
  }

  if (data.periode !== undefined && data.periode.trim() !== "") {
    payload.periode = data.periode.trim();
  }

  if (data.tanggalPrediksi !== undefined) {
    const normalizedDate = normalizeForecastDate(data.tanggalPrediksi);

    if (normalizedDate) {
      payload.tanggalPrediksi = normalizedDate;
    }
  }

  return payload;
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
    throw new Error(
      mapForecastErrorMessage(
        response.status,
        data as ForecastErrorBody | null,
      ),
    );
  }

  return data as InventoryForecastsResponse;
}

export async function createInventoryForecast(
  data: InventoryForecastPayload,
): Promise<InventoryForecastCreateResponse> {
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
      body: JSON.stringify(buildForecastPayload(data)),
    },
  );

  const responseData = await safeJsonParse(response);

  // Warning: Explicitly checking for 201 as per spec
  if (response.status !== 201) {
    throw new Error(
      mapForecastErrorMessage(
        response.status,
        responseData as ForecastErrorBody | null,
        "create",
      ),
    );
  }

  return responseData as InventoryForecastCreateResponse;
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
    throw new Error(
      mapForecastErrorMessage(
        response.status,
        data as ForecastErrorBody | null,
      ),
    );
  }

  return data as InventoryForecastDetailResponse;
}

export async function updateInventoryForecast(
  id: string,
  data: Partial<InventoryForecastPayload>,
): Promise<InventoryForecastUpdateResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/inventory-forecast/${id}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(buildForecastPayload(data)),
    },
  );

  const responseData = await safeJsonParse(response);

  if (!response.ok) {
    throw new Error(
      mapForecastErrorMessage(
        response.status,
        responseData as ForecastErrorBody | null,
        "update",
      ),
    );
  }

  return responseData as InventoryForecastUpdateResponse;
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
    throw new Error(
      mapForecastErrorMessage(
        response.status,
        data as ForecastErrorBody | null,
      ),
    );
  }

  return data as InventoryForecastDeleteResponse;
}

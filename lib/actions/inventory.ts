"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type {
  InventoriesResponse,
  InventoryCreateResponse,
  InventoryDetailResponse,
} from "@/types/inventory";
import { getAuthToken } from "./auth";

/**
 * Handle API status code map and duplicate errors
 * for Branch Manager Inventory.
 */
function mapInventoryErrorMessage(
  status: number,
  body?: { message?: string } | null,
  operation?: "create" | "update",
): string {
  if (status === 400) {
    const errorMsg = body?.message?.toLowerCase() || "";
    if (
      (operation === "create" || operation === "update") &&
      (errorMsg.includes("duplicate") ||
        errorMsg.includes("combination") ||
        errorMsg.includes("sudah ada"))
    ) {
      return "Kombinasi produk dan gudang sudah ada, silakan pilih kombinasi lain";
    }
    return body?.message || "Data tidak valid";
  }
  if (status === 401)
    return "Session Anda telah berakhir, silakan login kembali";
  if (status === 404) return "Inventory tidak ditemukan";
  if (status === 405) return "Method tidak diizinkan";
  if (status >= 500) return "Kesalahan server, coba lagi nanti";

  return body?.message || "Terjadi kesalahan";
}

async function safeJsonParse(response: Response) {
  try {
    return await response.json();
  } catch (_error) {
    throw new Error("Response format tidak valid dari server");
  }
}

/**
 * Get all inventories.
 * Response will contain an array of inventory items populated with product and warehouse data.
 */
export async function getInventories(): Promise<InventoriesResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(`${API_BASE_URL}/api/branch-manager/inventory`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const data = await safeJsonParse(response);

  if (!response.ok) {
    throw new Error(mapInventoryErrorMessage(response.status, data));
  }

  return data;
}

/**
 * Create a new inventory record.
 * @param data Request payload. `produkId` and `gudangId` are required.
 * Returns the created document fully populated.
 */
export async function createInventory(data: {
  produkId: string;
  gudangId: string;
  jumlah?: number;
  stokMinimum?: number;
}): Promise<InventoryCreateResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const payload: {
    produkId: string;
    gudangId: string;
    jumlah?: number;
    stokMinimum?: number;
  } = {
    produkId: data.produkId,
    gudangId: data.gudangId,
  };
  if (data.jumlah !== undefined) payload.jumlah = data.jumlah;
  if (data.stokMinimum !== undefined) payload.stokMinimum = data.stokMinimum;

  const response = await fetch(`${API_BASE_URL}/api/branch-manager/inventory`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const responseData = await safeJsonParse(response);

  // Endpoint explicitly returns 201 Created for a successful insertion
  if (response.status !== 201) {
    throw new Error(
      mapInventoryErrorMessage(response.status, responseData, "create"),
    );
  }

  return responseData;
}

/**
 * Retrieve specific inventory detail.
 * Returns fully populated product and warehouse info inside the object.
 */
export async function getInventoryById(
  id: string,
): Promise<InventoryDetailResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/inventory/${id}`,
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
    throw new Error(mapInventoryErrorMessage(response.status, data));
  }

  return data;
}

/**
 * Update an existing inventory document.
 * All fields are optional. Populated object is returned back.
 */
export async function updateInventory(
  id: string,
  data: {
    produkId?: string;
    gudangId?: string;
    jumlah?: number;
    stokMinimum?: number;
  },
) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const payload: {
    produkId?: string;
    gudangId?: string;
    jumlah?: number;
    stokMinimum?: number;
  } = {};
  if (data.produkId !== undefined) payload.produkId = data.produkId;
  if (data.gudangId !== undefined) payload.gudangId = data.gudangId;
  if (data.jumlah !== undefined) payload.jumlah = data.jumlah;
  if (data.stokMinimum !== undefined) payload.stokMinimum = data.stokMinimum;

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/inventory/${id}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  const responseData = await safeJsonParse(response);

  if (!response.ok) {
    throw new Error(
      mapInventoryErrorMessage(response.status, responseData, "update"),
    );
  }

  return responseData;
}

/**
 * Delete a specific inventory record inside the system based on provided ID.
 */
export async function deleteInventory(id: string) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/inventory/${id}`,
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
    throw new Error(mapInventoryErrorMessage(response.status, data));
  }

  return data;
}

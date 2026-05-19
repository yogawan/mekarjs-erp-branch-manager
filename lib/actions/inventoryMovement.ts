"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type {
  InventoryMovementCreateInput,
  InventoryMovementDeleteResponse,
  InventoryMovementDetailResponse,
  InventoryMovementMutationResponse,
  InventoryMovementResponse,
  InventoryMovementUpdateResponse,
} from "@/types/inventoryMovement";
import { getAuthToken } from "./auth";

type InventoryMovementErrorBody = {
  message?: string;
};

/**
 * Maps inventory movement API errors into user-facing messages.
 */
function mapInventoryMovementErrorMessage(
  status: number,
  errorBody?: InventoryMovementErrorBody | null,
  context?: "list" | "detail" | "create" | "update" | "delete",
) {
  if (status === 400) {
    if (context === "detail") {
      return errorBody?.message || "ID mutasi stok tidak valid";
    }

    const validationMessage =
      errorBody?.message || context === "update"
        ? "Data mutasi stok tidak valid untuk diperbarui"
        : "Validasi gagal. Periksa semua field wajib sesuai tipe mutasi.";
    return validationMessage;
  }

  if (status === 401) {
    return "Session Anda telah berakhir, silakan login kembali";
  }

  if (status === 404) {
    if (context === "delete") {
      return "Mutasi stok tidak ditemukan";
    }

    return "Data tidak ditemukan";
  }

  if (status === 405) {
    return "Method tidak diizinkan";
  }

  if (status >= 500) {
    return "Kesalahan server, coba lagi nanti";
  }

  return errorBody?.message || "Terjadi kesalahan saat memproses permintaan";
}

/**
 * Safely parses JSON API responses and fails with a clear message.
 */
async function safeJsonParse<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch (_error) {
    return null;
  }
}

export type InventoryMovementCreateData = {
  produkId: string;
  tipe: "MASUK" | "KELUAR" | "TRANSFER";
  jumlah: number;
  gudangAsalId?: string;
  gudangTujuanId?: string;
  gudangId?: string;
  catatan?: string;
};

function normalizeInventoryMovementInput(
  data: InventoryMovementCreateInput,
): InventoryMovementCreateData {
  return data;
}

/**
 * Validates movement payload rules based on the selected movement type.
 */
function validateInventoryMovementRequest(data: InventoryMovementCreateData) {
  const errors: string[] = [];

  if (!data.produkId) {
    errors.push("produkId wajib");
  }

  if (!data.tipe) {
    errors.push("tipe wajib");
  }

  if (!data.jumlah || data.jumlah <= 0) {
    errors.push("jumlah wajib dan harus lebih besar dari 0");
  }

  if (data.tipe === "MASUK" || data.tipe === "KELUAR") {
    if (!data.gudangId) {
      errors.push(`gudangId wajib untuk tipe ${data.tipe}`);
    }
  }

  if (data.tipe === "TRANSFER") {
    if (!data.gudangAsalId) {
      errors.push("gudangAsalId wajib untuk tipe TRANSFER");
    }

    if (!data.gudangTujuanId) {
      errors.push("gudangTujuanId wajib untuk tipe TRANSFER");
    }

    if (
      data.gudangAsalId &&
      data.gudangTujuanId &&
      data.gudangAsalId === data.gudangTujuanId
    ) {
      errors.push("Gudang asal dan tujuan tidak boleh sama");
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Fetches the full inventory movement list.
 * The API does not support filtering or pagination.
 */
export async function getInventoryMovements(): Promise<InventoryMovementResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/inventory-movement`,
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
    InventoryMovementResponse & InventoryMovementErrorBody
  >(response);

  if (!response.ok) {
    throw new Error(
      mapInventoryMovementErrorMessage(response.status, responseData, "list"),
    );
  }

  if (!responseData) {
    throw new Error("Format respons tidak valid dari server");
  }

  return responseData;
}

/**
 * Creates a new inventory movement.
 * For MASUK/KELUAR, `gudangId` is required.
 * For TRANSFER, `gudangAsalId` and `gudangTujuanId` are required.
 */
export async function createInventoryMovement(
  data: InventoryMovementCreateInput,
): Promise<InventoryMovementMutationResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const normalizedData = normalizeInventoryMovementInput(data);

  const validation = validateInventoryMovementRequest(normalizedData);
  if (!validation.isValid) {
    throw new Error(validation.errors.join(". "));
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/inventory-movement`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(normalizedData),
    },
  );

  const responseData = await safeJsonParse<
    InventoryMovementMutationResponse & InventoryMovementErrorBody
  >(response);

  if (response.status !== 201) {
    throw new Error(
      mapInventoryMovementErrorMessage(response.status, responseData, "create"),
    );
  }

  if (!responseData) {
    throw new Error("Format respons tidak valid dari server");
  }

  return responseData;
}

/**
 * Fetches an inventory movement by id.
 */
export async function getInventoryMovementById(
  id: string,
): Promise<InventoryMovementDetailResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/inventory-movement/${id}`,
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
    InventoryMovementDetailResponse & InventoryMovementErrorBody
  >(response);

  if (!response.ok) {
    throw new Error(
      mapInventoryMovementErrorMessage(response.status, responseData, "detail"),
    );
  }

  if (!responseData) {
    throw new Error("Format respons tidak valid dari server");
  }

  return responseData;
}

/**
 * Updates an inventory movement by id.
 */
export async function updateInventoryMovement(
  id: string,
  data: InventoryMovementCreateInput,
): Promise<InventoryMovementUpdateResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const normalizedData = normalizeInventoryMovementInput(data);

  const validation = validateInventoryMovementRequest(normalizedData);
  if (!validation.isValid) {
    throw new Error(validation.errors.join(". "));
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/inventory-movement/${id}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(normalizedData),
    },
  );

  const responseData = await safeJsonParse<
    InventoryMovementUpdateResponse & InventoryMovementErrorBody
  >(response);

  if (!response.ok) {
    throw new Error(
      mapInventoryMovementErrorMessage(response.status, responseData, "update"),
    );
  }

  if (!responseData) {
    throw new Error("Format respons tidak valid dari server");
  }

  return responseData;
}

/**
 * Deletes an inventory movement by id.
 */
export async function deleteInventoryMovement(
  id: string,
): Promise<InventoryMovementDeleteResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    // Inventory movements are deleted via the inventory-movement resource.
    `${API_BASE_URL}/api/branch-manager/inventory-movement/${id}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    },
  );

  const responseData = await safeJsonParse<
    InventoryMovementDeleteResponse & InventoryMovementErrorBody
  >(response);

  if (!response.ok) {
    throw new Error(
      mapInventoryMovementErrorMessage(response.status, responseData, "delete"),
    );
  }

  if (!responseData) {
    throw new Error("Format respons tidak valid dari server");
  }

  return responseData;
}

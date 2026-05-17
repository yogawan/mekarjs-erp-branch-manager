"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type {
  PurchaseDetailResponse,
  PurchasesResponse,
} from "@/types/purchase";
import { getAuthToken } from "./auth";

type PurchaseErrorBody = {
  message?: string;
};

type PurchaseRequestBody = {
  supplierId?: string;
  namaMaterial?: string;
  unit?: string;
  hargaPerUnit?: number;
  jumlah?: number;
};

/**
 * Helper error parser
 */
function parseErrorBody(
  body: PurchaseErrorBody | undefined,
  status: number,
): string {
  if (status === 401)
    return "Session Anda telah berakhir, silakan login kembali";
  if (status === 404) return "Purchase tidak ditemukan";
  if (status === 405) return "Method tidak diizinkan";
  if (status >= 500) return "Kesalahan server, coba lagi nanti";

  if (body?.message) {
    return body.message;
  }
  return "Data tidak valid atau request tidak dapat diproses";
}

async function safeJsonParse<T>(response: Response): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch (_error) {
    throw new Error("Response format tidak valid dari server");
  }
}

/**
 * Get all purchases
 */
export async function getPurchases(): Promise<PurchasesResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(`${API_BASE_URL}/api/branch-manager/purchase`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const data = await safeJsonParse(response);

  if (!response.ok) {
    throw new Error(
      parseErrorBody(data as PurchaseErrorBody | undefined, response.status),
    );
  }

  return data as PurchasesResponse;
}

/**
 * Get purchase by ID
 */
export async function getPurchaseById(
  id: string,
): Promise<PurchaseDetailResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/purchase/${id}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    },
  );

  const data = await safeJsonParse<PurchaseDetailResponse | PurchaseErrorBody>(
    response,
  );

  if (!response.ok) {
    throw new Error(
      parseErrorBody(data as PurchaseErrorBody | undefined, response.status),
    );
  }

  return data as PurchaseDetailResponse;
}

/**
 * Create a new purchase
 * totalHarga is automatically calculated by backend schema pre-save hook.
 */
export async function createPurchase(data: {
  supplierId: string;
  namaMaterial: string;
  unit?: string;
  hargaPerUnit: number;
  jumlah: number;
}): Promise<PurchaseDetailResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  // Construct request body according to spec without extra undefined fields
  const requestBody: PurchaseRequestBody = {
    supplierId: data.supplierId,
    namaMaterial: data.namaMaterial,
    hargaPerUnit: Number(data.hargaPerUnit),
    jumlah: Number(data.jumlah),
  };

  if (data.unit) {
    requestBody.unit = data.unit;
  }

  const response = await fetch(`${API_BASE_URL}/api/branch-manager/purchase`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  });

  const responseData = await safeJsonParse<
    PurchaseDetailResponse | PurchaseErrorBody
  >(response);

  if (response.status !== 201) {
    throw new Error(
      parseErrorBody(
        responseData as PurchaseErrorBody | undefined,
        response.status,
      ),
    );
  }

  return responseData as PurchaseDetailResponse;
}

/**
 * Update an existing purchase
 * All fields are optional according to API spec.
 */
export async function updatePurchase(
  id: string,
  data: {
    supplierId?: string;
    namaMaterial?: string;
    unit?: string;
    hargaPerUnit?: number;
    jumlah?: number;
  },
): Promise<PurchaseDetailResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  // Clean payload
  const requestBody: PurchaseRequestBody = {};
  if (data.supplierId) requestBody.supplierId = data.supplierId;
  if (data.namaMaterial) requestBody.namaMaterial = data.namaMaterial;
  if (data.unit) requestBody.unit = data.unit;
  if (data.hargaPerUnit !== undefined)
    requestBody.hargaPerUnit = Number(data.hargaPerUnit);
  if (data.jumlah !== undefined) requestBody.jumlah = Number(data.jumlah);

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/purchase/${id}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    },
  );

  const responseData = await safeJsonParse<
    PurchaseDetailResponse | PurchaseErrorBody
  >(response);

  if (!response.ok) {
    throw new Error(
      parseErrorBody(
        responseData as PurchaseErrorBody | undefined,
        response.status,
      ),
    );
  }

  return responseData as PurchaseDetailResponse;
}

/**
 * Delete an existing purchase
 */
export async function deletePurchase(
  id: string,
): Promise<{ success: boolean; message?: string }> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/purchase/${id}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    },
  );

  const responseData = await safeJsonParse<
    { success: boolean; message?: string } | PurchaseErrorBody
  >(response);

  if (!response.ok) {
    throw new Error(
      parseErrorBody(
        responseData as PurchaseErrorBody | undefined,
        response.status,
      ),
    );
  }

  return responseData as { success: boolean; message?: string };
}

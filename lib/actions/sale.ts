"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type { SaleDetailResponse, SalesResponse } from "@/types/sale";
import { getAuthToken } from "./auth";

type SaleErrorBody = {
  message?: string;
};

type SaleRequestBody = {
  customerId?: string;
  productId?: string;
  jumlah?: number;
};

/**
 * Helper error parser
 */
function parseErrorBody(
  body: SaleErrorBody | undefined,
  status: number,
): string {
  if (status === 401)
    return "Session Anda telah berakhir, silakan login kembali";
  if (status === 404) return "Sale tidak ditemukan";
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
 * Get all sales
 */
export async function getSales(): Promise<SalesResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(`${API_BASE_URL}/api/branch-manager/sale`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const data = await safeJsonParse<SalesResponse | SaleErrorBody>(response);

  if (!response.ok) {
    throw new Error(
      parseErrorBody(data as SaleErrorBody | undefined, response.status),
    );
  }

  return data as SalesResponse;
}

/**
 * Get sale by ID
 */
export async function getSaleById(id: string): Promise<SaleDetailResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/sale/${id}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    },
  );

  const data = await safeJsonParse<SaleDetailResponse | SaleErrorBody>(
    response,
  );

  if (!response.ok) {
    throw new Error(
      parseErrorBody(data as SaleErrorBody | undefined, response.status),
    );
  }

  return data as SaleDetailResponse;
}

/**
 * Create a new sale
 */
export async function createSale(data: {
  customerId: string;
  productId: string;
  jumlah: number;
}): Promise<SaleDetailResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const requestBody: SaleRequestBody = {
    customerId: data.customerId,
    productId: data.productId,
    jumlah: Number(data.jumlah),
  };

  const response = await fetch(`${API_BASE_URL}/api/branch-manager/sale`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  });

  const responseData = await safeJsonParse<SaleDetailResponse | SaleErrorBody>(
    response,
  );

  if (response.status !== 201) {
    throw new Error(
      parseErrorBody(
        responseData as SaleErrorBody | undefined,
        response.status,
      ),
    );
  }

  return responseData as SaleDetailResponse;
}

/**
 * Update an existing sale
 */
export async function updateSale(
  id: string,
  data: {
    customerId?: string;
    productId?: string;
    jumlah?: number;
  },
): Promise<SaleDetailResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const requestBody: SaleRequestBody = {};
  if (data.customerId) requestBody.customerId = data.customerId;
  if (data.productId) requestBody.productId = data.productId;
  if (data.jumlah !== undefined) requestBody.jumlah = Number(data.jumlah);

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/sale/${id}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    },
  );

  const responseData = await safeJsonParse<SaleDetailResponse | SaleErrorBody>(
    response,
  );

  if (!response.ok) {
    throw new Error(
      parseErrorBody(
        responseData as SaleErrorBody | undefined,
        response.status,
      ),
    );
  }

  return responseData as SaleDetailResponse;
}

/**
 * Delete an existing sale
 */
export async function deleteSale(
  id: string,
): Promise<{ success: boolean; message?: string }> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/sale/${id}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    },
  );

  const responseData = await safeJsonParse<
    { success: boolean; message?: string } | SaleErrorBody
  >(response);

  if (!response.ok) {
    throw new Error(
      parseErrorBody(
        responseData as SaleErrorBody | undefined,
        response.status,
      ),
    );
  }

  return responseData as { success: boolean; message?: string };
}

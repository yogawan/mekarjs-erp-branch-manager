"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type {
  ProductCreateResponse,
  ProductDetailResponse,
  ProductsResponse,
  ProductUpdateResponse,
} from "@/types/product";
import { getAuthToken } from "./auth";

function mapProductErrorMessage(
  status: number,
  errorBody?: { message?: string } | null,
  context?: "create" | "update",
): string {
  if (status === 400) {
    if (context === "create" || context === "update") {
      return (
        errorBody?.message ||
        "Validasi gagal, field wajib tidak lengkap, atau kodeSku sudah terdaftar di cabang yang sama"
      );
    }
    return "ID product tidak valid atau permintaan salah";
  }
  if (status === 401)
    return "Session Anda telah berakhir, silakan login kembali";
  if (status === 404) return "Product tidak ditemukan";
  if (status === 405) return "Method tidak diizinkan";
  if (status >= 500) return "Kesalahan server, coba lagi nanti";

  return errorBody?.message || "Terjadi kesalahan";
}

async function safeJsonParse(response: Response) {
  try {
    return await response.json();
  } catch (_error) {
    throw new Error("Response format tidak valid dari server");
  }
}

/**
 * Mengambil daftar product untuk branch manager dengan opsi filter cabangId.
 */
export async function getProducts(filters?: {
  cabangId?: string;
}): Promise<ProductsResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const params = new URLSearchParams();
  if (filters?.cabangId) params.append("cabangId", filters.cabangId);
  const queryString = params.toString();
  const url = `${API_BASE_URL}/api/branch-manager/product${queryString ? `?${queryString}` : ""}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const data = await safeJsonParse(response);

  if (!response.ok) {
    throw new Error(mapProductErrorMessage(response.status, data));
  }

  return data;
}

/**
 * Membuat product baru.
 * Expects 201 Created.
 */
export async function createProduct(data: {
  nama: string;
  kodeSku: string;
  deskripsi: string;
  satuan: string;
  hargaJual: number;
  aktif: boolean;
  cabangId: string;
}): Promise<ProductCreateResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(`${API_BASE_URL}/api/branch-manager/product`, {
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
      mapProductErrorMessage(response.status, responseData, "create"),
    );
  }

  return responseData;
}

/**
 * Mengambil detail product berdasarkan id.
 */
export async function getProductById(
  id: string,
): Promise<ProductDetailResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/product/${id}`,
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
    throw new Error(mapProductErrorMessage(response.status, data));
  }

  return data;
}

/**
 * Memperbarui product berdasarkan id.
 * Endpoint mengembalikan 200 dengan raw entity mutation response.
 */
export async function updateProduct(
  id: string,
  data: {
    nama: string;
    kodeSku: string;
    deskripsi: string;
    satuan: string;
    hargaJual: number;
    aktif: boolean;
    cabangId: string;
  },
): Promise<ProductUpdateResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/product/${id}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    },
  );

  const responseData = await safeJsonParse(response);

  if (!response.ok) {
    throw new Error(
      mapProductErrorMessage(response.status, responseData, "update"),
    );
  }

  return responseData;
}

/**
 * Menghapus product berdasarkan id.
 */
export async function deleteProduct(id: string) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/product/${id}`,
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
    throw new Error(mapProductErrorMessage(response.status, data));
  }

  return data;
}

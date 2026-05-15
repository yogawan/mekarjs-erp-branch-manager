"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type {
  SupplierDetailResponse,
  SuppliersResponse,
} from "@/types/supplier";
import { getAuthToken } from "./auth";

function mapSupplierErrorMessage(status: number, errorBody?: any): string {
  if (status === 400) {
    return errorBody?.message || "Data tidak valid atau request tidak dapat diproses";
  }
  if (status === 401) return "Session Anda telah berakhir, silakan login kembali";
  if (status === 404) return "Supplier tidak ditemukan";
  if (status === 405) return "Method tidak diizinkan";
  if (status >= 500) return "Kesalahan server, coba lagi nanti";
  
  return errorBody?.message || "Terjadi kesalahan";
}

async function safeJsonParse(response: Response) {
  try {
    return await response.json();
  } catch (error) {
    throw new Error("Response format tidak valid dari server");
  }
}

/**
 * Mengambil daftar supplier.
 * Query parameter optional: isActive, namaPerusahaan.
 */
export async function getSuppliers(filters?: { isActive?: boolean; namaPerusahaan?: string }): Promise<SuppliersResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const params = new URLSearchParams();
  if (filters?.isActive !== undefined) params.append("isActive", filters.isActive.toString());
  if (filters?.namaPerusahaan !== undefined) params.append("namaPerusahaan", filters.namaPerusahaan);
  
  const queryString = params.toString();
  const url = `${API_BASE_URL}/api/branch-manager/supplier${queryString ? "?" + queryString : ""}`;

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
    throw new Error(mapSupplierErrorMessage(response.status, data));
  }

  return data;
}

export async function getSupplierById(
  id: string,
): Promise<SupplierDetailResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/supplier/${id}`,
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
    throw new Error(mapSupplierErrorMessage(response.status, data));
  }

  return data;
}

/**
 * Membuat data supplier baru. Required: namaPerusahaan.
 */
export async function createSupplier(data: {
  namaPerusahaan: string;
  email?: string;
  kontak?: string;
  alamatPerusahaan?: string;
  materialYangDiSupply?: string[];
  isActive?: boolean;
}) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }
  
  const payload: any = {
    namaPerusahaan: data.namaPerusahaan,
  };
  if (data.email !== undefined) payload.email = data.email;
  if (data.kontak !== undefined) payload.kontak = data.kontak;
  if (data.alamatPerusahaan !== undefined) payload.alamatPerusahaan = data.alamatPerusahaan;
  if (data.materialYangDiSupply !== undefined) payload.materialYangDiSupply = data.materialYangDiSupply;
  if (data.isActive !== undefined) payload.isActive = data.isActive;

  const response = await fetch(`${API_BASE_URL}/api/branch-manager/supplier`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const responseData = await safeJsonParse(response);

  if (response.status !== 201) {
    throw new Error(mapSupplierErrorMessage(response.status, responseData));
  }

  return responseData;
}

/**
 * Memperbarui data supplier. All fields are optional.
 */
export async function updateSupplier(
  id: string,
  data: {
    namaPerusahaan?: string;
    email?: string;
    kontak?: string;
    alamatPerusahaan?: string;
    materialYangDiSupply?: string[];
    isActive?: boolean;
  },
) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const payload: any = {};
  if (data.namaPerusahaan !== undefined) payload.namaPerusahaan = data.namaPerusahaan;
  if (data.email !== undefined) payload.email = data.email;
  if (data.kontak !== undefined) payload.kontak = data.kontak;
  if (data.alamatPerusahaan !== undefined) payload.alamatPerusahaan = data.alamatPerusahaan;
  if (data.materialYangDiSupply !== undefined) payload.materialYangDiSupply = data.materialYangDiSupply;
  if (data.isActive !== undefined) payload.isActive = data.isActive;

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/supplier/${id}`,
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

  if (response.status !== 200) {
    throw new Error(mapSupplierErrorMessage(response.status, responseData));
  }

  return responseData;
}

export async function deleteSupplier(id: string) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/supplier/${id}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    },
  );

  const data = await safeJsonParse(response);

  if (response.status !== 200) {
    throw new Error(mapSupplierErrorMessage(response.status, data));
  }

  return data;
}

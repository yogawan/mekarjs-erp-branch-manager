"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type {
  SupplierDetailResponse,
  SuppliersResponse,
} from "@/types/supplier";
import { getAuthToken } from "./auth";

type SupplierErrorBody = {
  message?: string;
};

function mapSupplierErrorMessage(
  status: number,
  errorBody?: SupplierErrorBody,
): string {
  if (status === 400) {
    return (
      errorBody?.message || "Data tidak valid atau request tidak dapat diproses"
    );
  }
  if (status === 401)
    return "Session Anda telah berakhir, silakan login kembali";
  if (status === 404) return "Supplier tidak ditemukan";
  if (status === 405) return "Method tidak diizinkan";
  if (status >= 500) return "Kesalahan server, coba lagi nanti";

  return errorBody?.message || "Terjadi kesalahan";
}

async function safeJsonParse(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch (_error) {
    throw new Error("Response format tidak valid dari server");
  }
}

function toSupplierErrorBody(value: unknown): SupplierErrorBody | undefined {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }

  const body = value as Record<string, unknown>;

  return typeof body.message === "string"
    ? { message: body.message }
    : undefined;
}

/**
 * Mengambil daftar supplier.
 * Query parameter optional: isActive, namaPerusahaan.
 */
export async function getSuppliers(filters?: {
  isActive?: boolean;
  namaPerusahaan?: string;
}): Promise<SuppliersResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const params = new URLSearchParams();
  if (filters?.isActive !== undefined)
    params.append("isActive", filters.isActive.toString());
  if (filters?.namaPerusahaan !== undefined)
    params.append("namaPerusahaan", filters.namaPerusahaan);

  const queryString = params.toString();
  const url = `${API_BASE_URL}/api/branch-manager/supplier${queryString ? `?${queryString}` : ""}`;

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
    throw new Error(
      mapSupplierErrorMessage(response.status, toSupplierErrorBody(data)),
    );
  }

  return data as SuppliersResponse;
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
    throw new Error(
      mapSupplierErrorMessage(response.status, toSupplierErrorBody(data)),
    );
  }

  return data as SupplierDetailResponse;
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

  const payload: {
    namaPerusahaan: string;
    email?: string;
    kontak?: string;
    alamatPerusahaan?: string;
    materialYangDiSupply?: string[];
    isActive?: boolean;
  } = {
    namaPerusahaan: data.namaPerusahaan,
  };
  if (data.email !== undefined) payload.email = data.email;
  if (data.kontak !== undefined) payload.kontak = data.kontak;
  if (data.alamatPerusahaan !== undefined)
    payload.alamatPerusahaan = data.alamatPerusahaan;
  if (data.materialYangDiSupply !== undefined)
    payload.materialYangDiSupply = data.materialYangDiSupply;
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
    throw new Error(
      mapSupplierErrorMessage(
        response.status,
        toSupplierErrorBody(responseData),
      ),
    );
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

  const payload: {
    namaPerusahaan?: string;
    email?: string;
    kontak?: string;
    alamatPerusahaan?: string;
    materialYangDiSupply?: string[];
    isActive?: boolean;
  } = {};
  if (data.namaPerusahaan !== undefined)
    payload.namaPerusahaan = data.namaPerusahaan;
  if (data.email !== undefined) payload.email = data.email;
  if (data.kontak !== undefined) payload.kontak = data.kontak;
  if (data.alamatPerusahaan !== undefined)
    payload.alamatPerusahaan = data.alamatPerusahaan;
  if (data.materialYangDiSupply !== undefined)
    payload.materialYangDiSupply = data.materialYangDiSupply;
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
    throw new Error(
      mapSupplierErrorMessage(
        response.status,
        toSupplierErrorBody(responseData),
      ),
    );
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
    throw new Error(
      mapSupplierErrorMessage(response.status, toSupplierErrorBody(data)),
    );
  }

  return data;
}

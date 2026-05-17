"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type {
  CustomerCreateResponse,
  CustomerDetailResponse,
  CustomersResponse,
  CustomerUpdateResponse,
} from "@/types/customer";
import { getAuthToken } from "./auth";

type CustomerErrorBody = {
  message?: string;
};

function mapCustomerErrorMessage(
  status: number,
  errorBody?: CustomerErrorBody,
  context?: string,
): string {
  const defaultMsg = errorBody?.message || "Terjadi kesalahan";

  if (status === 400) {
    if (context === "create") {
      if (defaultMsg.toLowerCase().includes("email"))
        return "Email sudah terdaftar atau format tidak valid";
      return (
        errorBody?.message ||
        "Request tidak valid. Cek: nama, email, password, alamat"
      );
    }
    return defaultMsg || "ID tidak valid atau request tidak dapat diproses";
  }
  if (status === 401)
    return "Session Anda telah berakhir, silakan login kembali";
  if (status === 404) return "Customer tidak ditemukan";
  if (status === 405) return "Method tidak diizinkan";
  if (status >= 500) return "Kesalahan server, coba lagi nanti";

  return defaultMsg;
}

async function safeJsonParse(response: Response) {
  try {
    return await response.json();
  } catch (_error) {
    throw new Error("Response format tidak valid dari server");
  }
}

/**
 * Mengambil daftar customer.
 * Query parameter optional: isActive (boolean), nama (string case-insensitive partial match).
 */
export async function getCustomers(filters?: {
  isActive?: boolean;
  nama?: string;
}): Promise<CustomersResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const params = new URLSearchParams();
  if (filters?.isActive !== undefined)
    params.append("isActive", filters.isActive.toString());
  if (filters?.nama) params.append("nama", filters.nama);

  const queryString = params.toString();
  const url = `${API_BASE_URL}/api/branch-manager/customers${queryString ? `?${queryString}` : ""}`;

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
    throw new Error(mapCustomerErrorMessage(response.status, data));
  }

  return data;
}

/**
 * Mengambil detail customer berdasarkan id.
 */
export async function getCustomerById(
  id: string,
): Promise<CustomerDetailResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/customers/${id}`,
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
    throw new Error(mapCustomerErrorMessage(response.status, data));
  }

  return data;
}

/**
 * Membuat akun customer baru.
 */
export async function createCustomer(data: {
  nama: string;
  email: string;
  password: string;
  alamat: string;
}): Promise<CustomerCreateResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const payload = {
    nama: data.nama,
    email: data.email,
    password: data.password,
    alamat: data.alamat,
  };

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/customers/account/create-account`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  const responseData = await safeJsonParse(response);

  // POST create sukses mengembalikan 201 Created
  if (response.status !== 201) {
    throw new Error(
      mapCustomerErrorMessage(response.status, responseData, "create"),
    );
  }

  return responseData;
}

/**
 * Mengubah status aktif customer.
 */
export async function updateCustomerStatus(
  id: string,
  data: {
    isActive: boolean;
  },
): Promise<CustomerUpdateResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/customers/${id}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ isActive: data.isActive }),
    },
  );

  const responseData = await safeJsonParse(response);

  if (response.status !== 200) {
    throw new Error(mapCustomerErrorMessage(response.status, responseData));
  }

  return responseData;
}

/**
 * Menghapus customer berdasarkan id.
 */
export async function deleteCustomer(id: string) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/customers/${id}`,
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
    throw new Error(mapCustomerErrorMessage(response.status, data));
  }

  return data;
}

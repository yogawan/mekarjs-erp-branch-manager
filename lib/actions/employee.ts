"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type {
  EmployeeDetailResponse,
  EmployeesResponse,
} from "@/types/employee";
import { getAuthToken } from "./auth";

function mapEmployeeErrorMessage(status: number, body?: any, operation?: "create" | "update"): string {
  if (status === 400) {
    if (body?.message?.toLowerCase().includes("email")) {
      return "Email sudah terdaftar, silakan gunakan email lain";
    }
    return body?.message || "Data tidak valid";
  }
  if (status === 401) return "Session Anda telah berakhir, silakan login kembali";
  if (status === 404) return "Karyawan tidak ditemukan";
  if (status === 405) return "Method tidak diizinkan";
  if (status >= 500) return "Kesalahan server, coba lagi nanti";
  
  return body?.message || "Terjadi kesalahan";
}

async function safeJsonParse(response: Response) {
  try {
    return await response.json();
  } catch (error) {
    throw new Error("Response format tidak valid dari server");
  }
}

export async function getEmployees(cabangId?: string): Promise<EmployeesResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const urlParams = new URLSearchParams();
  if (cabangId) {
    urlParams.append("cabangId", cabangId);
  }

  const response = await fetch(`${API_BASE_URL}/api/branch-manager/employee?${urlParams.toString()}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const data = await safeJsonParse(response);

  if (!response.ok) {
    throw new Error(mapEmployeeErrorMessage(response.status, data));
  }

  return data;
}

export async function createEmployee(data: {
  cabangId?: string;
  nama?: string;
  email?: string;
  telepon?: string;
  alamat?: string;
  gaji?: number;
  tanggalMasuk?: string;
  status?: string;
}) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }
  
  const payload: any = {};
  if (data.cabangId !== undefined) payload.cabangId = data.cabangId;
  if (data.nama !== undefined) payload.nama = data.nama;
  if (data.email !== undefined) payload.email = data.email;
  if (data.telepon !== undefined) payload.telepon = data.telepon;
  if (data.alamat !== undefined) payload.alamat = data.alamat;
  if (data.gaji !== undefined) payload.gaji = data.gaji;
  if (data.tanggalMasuk !== undefined) payload.tanggalMasuk = data.tanggalMasuk;
  if (data.status !== undefined) payload.status = data.status;

  const response = await fetch(`${API_BASE_URL}/api/branch-manager/employee`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const responseData = await safeJsonParse(response);

  if (response.status !== 201) {
    throw new Error(mapEmployeeErrorMessage(response.status, responseData, "create"));
  }

  return responseData;
}

export async function getEmployeeById(
  id: string,
): Promise<EmployeeDetailResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/employee/${id}`,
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
    throw new Error(mapEmployeeErrorMessage(response.status, data));
  }

  return data;
}

export async function updateEmployee(
  id: string,
  data: {
    cabangId?: string;
    nama?: string;
    email?: string;
    telepon?: string;
    alamat?: string;
    gaji?: number;
    tanggalMasuk?: string;
    status?: string;
  },
) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }
  
  const payload: any = {};
  if (data.cabangId !== undefined) payload.cabangId = data.cabangId;
  if (data.nama !== undefined) payload.nama = data.nama;
  if (data.email !== undefined) payload.email = data.email;
  if (data.telepon !== undefined) payload.telepon = data.telepon;
  if (data.alamat !== undefined) payload.alamat = data.alamat;
  if (data.gaji !== undefined) payload.gaji = data.gaji;
  if (data.tanggalMasuk !== undefined) payload.tanggalMasuk = data.tanggalMasuk;
  if (data.status !== undefined) payload.status = data.status;

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/employee/${id}`,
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
    throw new Error(mapEmployeeErrorMessage(response.status, responseData, "update"));
  }

  return responseData;
}

export async function deleteEmployee(id: string) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/employee/${id}`,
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
    throw new Error(mapEmployeeErrorMessage(response.status, data));
  }

  return data;
}

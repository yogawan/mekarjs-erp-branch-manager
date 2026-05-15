"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type {
  EmployeeAttendanceListResponse,
  EmployeeAttendanceCreateResponse,
} from "@/types/employeeAttendance";
import { getAuthToken } from "./auth";

function mapAttendanceErrorMessage(status: number, body?: any): string {
  if (status === 400) {
    const errorMsg = body?.message?.toLowerCase() || "";
    if (errorMsg.includes("minggu")) return "Tidak dapat menambahkan absensi pada hari Minggu (Libur)";
    if (errorMsg.includes("nonaktif") || errorMsg.includes("tidak aktif")) return "Karyawan tidak aktif, absensi ditolak";
    if (errorMsg.includes("libur")) return "Status LIBUR tidak dapat diinput secara manual";
    return body?.message || "Data tidak valid";
  }
  if (status === 401) return "Session Anda telah berakhir, silakan login kembali";
  if (status === 403) return "Akses ditolak: Data ini bukan milik cabang Anda";
  if (status === 404) return "Karyawan tidak ditemukan";
  if (status === 405) return "Method tidak diizinkan";
  if (status === 409) return "Absensi untuk karyawan pada tanggal ini sudah ada";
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

export async function getEmployeeAttendances(params?: {
  cabangId?: string;
  employeeId?: string;
  tanggalMulai?: string;
  tanggalSelesai?: string;
  status?: string;
  page?: number;
  limit?: number;
}): Promise<EmployeeAttendanceListResponse> {
  const token = await getAuthToken();
  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const urlParams = new URLSearchParams();
  if (params) {
    if (params.cabangId) urlParams.append("cabangId", params.cabangId);
    if (params.employeeId) urlParams.append("employeeId", params.employeeId);
    if (params.tanggalMulai) urlParams.append("tanggalMulai", params.tanggalMulai);
    if (params.tanggalSelesai) urlParams.append("tanggalSelesai", params.tanggalSelesai);
    if (params.status) urlParams.append("status", params.status);
    if (params.page !== undefined) urlParams.append("page", params.page.toString());
    if (params.limit !== undefined) urlParams.append("limit", params.limit.toString());
  }

  const response = await fetch(`${API_BASE_URL}/api/branch-manager/employee-attendance?${urlParams.toString()}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const data = await safeJsonParse(response);

  if (!response.ok) {
    throw new Error(mapAttendanceErrorMessage(response.status, data));
  }

  return data;
}

export async function createEmployeeAttendance(data: {
  cabangId: string;
  employeeId: string;
  tanggal: string;
  status: string;
  checkInAt?: string;
  checkOutAt?: string;
  jamKerjaMulai?: string;
  jamKerjaSelesai?: string;
  durasiMenit?: number;
  catatan?: string;
}): Promise<EmployeeAttendanceCreateResponse> {
  const token = await getAuthToken();
  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const payload: any = {
    cabangId: data.cabangId,
    employeeId: data.employeeId,
    tanggal: data.tanggal,
    status: data.status,
  };
  if (data.checkInAt !== undefined) payload.checkInAt = data.checkInAt;
  if (data.checkOutAt !== undefined) payload.checkOutAt = data.checkOutAt;
  if (data.jamKerjaMulai !== undefined) payload.jamKerjaMulai = data.jamKerjaMulai;
  if (data.jamKerjaSelesai !== undefined) payload.jamKerjaSelesai = data.jamKerjaSelesai;
  if (data.durasiMenit !== undefined) payload.durasiMenit = data.durasiMenit;
  if (data.catatan !== undefined) payload.catatan = data.catatan;

  const response = await fetch(`${API_BASE_URL}/api/branch-manager/employee-attendance`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const responseData = await safeJsonParse(response);

  if (response.status !== 201) {
    throw new Error(mapAttendanceErrorMessage(response.status, responseData));
  }

  return responseData;
}

export async function deleteEmployeeAttendance(id: string) {
  const token = await getAuthToken();
  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(`${API_BASE_URL}/api/branch-manager/employee-attendance/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const data = await safeJsonParse(response);

  if (!response.ok) {
    throw new Error(mapAttendanceErrorMessage(response.status, data));
  }

  return data;
}

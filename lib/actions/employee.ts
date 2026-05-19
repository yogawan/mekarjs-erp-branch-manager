"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type {
  EmployeeCreateInput,
  EmployeeDeleteResponse,
  EmployeeDetailResponse,
  EmployeeMutationResponse,
  EmployeesResponse,
  EmployeeUpdateInput,
} from "@/types/employee";
import { getAuthToken } from "./auth";

type EmployeeErrorBody = {
  message?: string;
};

function mapEmployeeErrorMessage(
  status: number,
  body?: EmployeeErrorBody,
  context?: "list" | "detail" | "create" | "update" | "delete",
): string {
  if (status === 400) {
    if (context === "create" || context === "update") {
      return (
        body?.message ||
        "Validasi gagal, field wajib tidak lengkap, atau email sudah terdaftar"
      );
    }

    return body?.message || "ID karyawan tidak valid atau permintaan salah";
  }
  if (status === 401)
    return "Session Anda telah berakhir, silakan login kembali";
  if (status === 404) return "Karyawan tidak ditemukan";
  if (status === 405) return "Method tidak diizinkan (endpoint config salah)";
  if (status >= 500) return "Kesalahan server, coba lagi nanti";

  return body?.message || "Terjadi kesalahan";
}

async function safeJsonParse(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch (_error) {
    throw new Error("Response format tidak valid dari server");
  }
}

function toEmployeeErrorBody(value: unknown): EmployeeErrorBody | undefined {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }

  const body = value as Record<string, unknown>;

  return typeof body.message === "string"
    ? { message: body.message }
    : undefined;
}

export async function getEmployees(
  cabangId?: string,
): Promise<EmployeesResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const urlParams = new URLSearchParams();
  if (cabangId) {
    urlParams.append("cabangId", cabangId);
  }

  const queryString = urlParams.toString();

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/employee${queryString ? `?${queryString}` : ""}`,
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
      mapEmployeeErrorMessage(
        response.status,
        toEmployeeErrorBody(data),
        "list",
      ),
    );
  }

  return data as EmployeesResponse;
}

function normalizeEmployeeMutationInput(
  data: EmployeeCreateInput | EmployeeUpdateInput,
) {
  return {
    cabangId: data.cabangId.trim(),
    nama: data.nama.trim(),
    email: data.email.trim(),
    telepon: data.telepon?.trim() || undefined,
    alamat: data.alamat?.trim() || undefined,
    gaji: typeof data.gaji === "number" ? data.gaji : undefined,
    tanggalMasuk: data.tanggalMasuk?.trim() || undefined,
    status: data.status,
  };
}

function validateEmployeeMutationInput(
  data: ReturnType<typeof normalizeEmployeeMutationInput>,
) {
  if (!data.cabangId || !data.nama || !data.email) {
    throw new Error("Cabang, nama, dan email wajib diisi");
  }
}

export async function createEmployee(
  data: EmployeeCreateInput,
): Promise<EmployeeMutationResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const normalizedData = normalizeEmployeeMutationInput(data);
  validateEmployeeMutationInput(normalizedData);

  const response = await fetch(`${API_BASE_URL}/api/branch-manager/employee`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(normalizedData),
  });

  const responseData = await safeJsonParse(response);

  if (response.status !== 201) {
    throw new Error(
      mapEmployeeErrorMessage(
        response.status,
        toEmployeeErrorBody(responseData),
        "create",
      ),
    );
  }

  return responseData as EmployeeMutationResponse;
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
    throw new Error(
      mapEmployeeErrorMessage(
        response.status,
        toEmployeeErrorBody(data),
        "detail",
      ),
    );
  }

  return data as EmployeeDetailResponse;
}

export async function updateEmployee(
  id: string,
  data: EmployeeUpdateInput,
): Promise<EmployeeMutationResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const normalizedData = normalizeEmployeeMutationInput(data);
  validateEmployeeMutationInput(normalizedData);

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/employee/${id}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(normalizedData),
    },
  );

  const responseData = await safeJsonParse(response);

  if (!response.ok) {
    throw new Error(
      mapEmployeeErrorMessage(
        response.status,
        toEmployeeErrorBody(responseData),
        "update",
      ),
    );
  }

  return responseData as EmployeeMutationResponse;
}

export async function deleteEmployee(
  id: string,
): Promise<EmployeeDeleteResponse> {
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
    throw new Error(
      mapEmployeeErrorMessage(
        response.status,
        toEmployeeErrorBody(data),
        "delete",
      ),
    );
  }

  return data as EmployeeDeleteResponse;
}

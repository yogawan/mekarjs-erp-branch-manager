"use server";

import { getAuthToken } from "./auth";
import { API_BASE_URL } from "@/lib/config/api";
import type {
  SuppliersResponse,
  SupplierDetailResponse,
} from "@/types/supplier";

export async function getSuppliers(): Promise<SuppliersResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Unauthorized");
  }

  const response = await fetch(`${API_BASE_URL}/api/branch-manager/supplier`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch suppliers");
  }

  return response.json();
}

export async function getSupplierById(
  id: string,
): Promise<SupplierDetailResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Unauthorized");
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

  if (!response.ok) {
    throw new Error("Failed to fetch supplier details");
  }

  return response.json();
}

export async function createSupplier(data: {
  namaPerusahaan: string;
  email: string;
  kontak: string;
  alamatPerusahaan: string;
  materialYangDiSupply: string[];
  isActive: boolean;
}) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Unauthorized");
  }

  const response = await fetch(`${API_BASE_URL}/api/branch-manager/supplier`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to create supplier");
  }

  return response.json();
}

export async function updateSupplier(
  id: string,
  data: {
    namaPerusahaan: string;
    email: string;
    kontak: string;
    alamatPerusahaan: string;
    materialYangDiSupply: string[];
    isActive: boolean;
  },
) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Unauthorized");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/supplier/${id}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    },
  );

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to update supplier");
  }

  return response.json();
}

export async function deleteSupplier(id: string) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Unauthorized");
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

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to delete supplier");
  }

  return response.json();
}

"use server";

import { getAuthToken } from "./auth";
import { API_BASE_URL } from "@/lib/config/api";
import type {
  CustomersResponse,
  CustomerCreateResponse,
  CustomerDetailResponse,
  CustomerUpdateResponse,
} from "@/types/customer";

export async function getCustomers(): Promise<CustomersResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Unauthorized");
  }

  const response = await fetch(`${API_BASE_URL}/api/branch-manager/customers`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch customers");
  }

  return response.json();
}

export async function getCustomerById(
  id: string,
): Promise<CustomerDetailResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Unauthorized");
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

  if (!response.ok) {
    throw new Error("Failed to fetch customer details");
  }

  return response.json();
}

export async function createCustomer(data: {
  nama: string;
  email: string;
  password: string;
  alamat: string;
}): Promise<CustomerCreateResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Unauthorized");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/customers/account/create-account`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    },
  );

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to create customer account");
  }

  return response.json();
}

export async function updateCustomerStatus(
  id: string,
  data: {
    isActive: boolean;
  },
): Promise<CustomerUpdateResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Unauthorized");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/customers/${id}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    },
  );

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to update customer status");
  }

  return response.json();
}

export async function deleteCustomer(id: string) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Unauthorized");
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

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to delete customer");
  }

  return response.json();
}

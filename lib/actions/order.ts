"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type {
  OrderDetailResponse,
  OrderFilters,
  OrdersResponse,
} from "@/types/order";
import { getAuthToken } from "./auth";

type OrderErrorBody = {
  message?: string;
};

function mapOrderErrorMessage(
  status: number,
  errorBody?: OrderErrorBody,
): string {
  if (status === 400) {
    return (
      errorBody?.message ||
      "Status order tidak valid (harus: diproses, sedang_loading, dalam_perjalanan, tiba_di_tujuan, sedang_dibongkar, atau selesai)"
    );
  }
  if (status === 401)
    return "Session Anda telah berakhir, silakan login kembali";
  if (status === 404) return "Order tidak ditemukan";
  if (status === 405) return "Method tidak diizinkan";
  if (status >= 500) return "Kesalahan server, coba lagi nanti";

  return errorBody?.message || "Terjadi kesalahan";
}

async function safeJsonParse(response: Response) {
  try {
    return await response.json();
  } catch (_error) {
    throw new Error("Invalid response format from server");
  }
}

const VALID_ORDER_STATUSES = [
  "diproses",
  "sedang_loading",
  "dalam_perjalanan",
  "tiba_di_tujuan",
  "sedang_dibongkar",
  "selesai",
];
function validateOrderStatus(status: string): boolean {
  return VALID_ORDER_STATUSES.includes(status);
}

export async function getOrders(
  filters?: OrderFilters,
): Promise<OrdersResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const params = new URLSearchParams();
  if (filters?.orderStatus) params.append("orderStatus", filters.orderStatus);
  if (filters?.paymentStatus)
    params.append("paymentStatus", filters.paymentStatus);
  if (filters?.customerId) params.append("customerId", filters.customerId);
  if (filters?.page) params.append("page", filters.page.toString());
  if (filters?.limit) params.append("limit", filters.limit.toString());

  const queryString = params.toString();
  const url = `${API_BASE_URL}/api/branch-manager/order-customer${queryString ? `?${queryString}` : ""}`;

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
    throw new Error(mapOrderErrorMessage(response.status, data));
  }

  return data;
}

export async function getOrderById(id: string): Promise<OrderDetailResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/order-customer/${id}`,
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
    throw new Error(mapOrderErrorMessage(response.status, data));
  }

  return data;
}

export async function updateOrderStatus(
  id: string,
  orderStatus:
    | "diproses"
    | "sedang_loading"
    | "dalam_perjalanan"
    | "tiba_di_tujuan"
    | "sedang_dibongkar"
    | "selesai",
) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  if (!validateOrderStatus(orderStatus)) {
    throw new Error("Status order tidak valid");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/order-customer/${id}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ orderStatus }),
    },
  );

  const responseData = await safeJsonParse(response);

  if (response.status !== 200) {
    throw new Error(mapOrderErrorMessage(response.status, responseData));
  }

  return responseData;
}

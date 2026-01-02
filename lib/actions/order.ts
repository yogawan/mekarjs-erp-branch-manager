"use server";

import { getAuthToken } from "./auth";
import { API_BASE_URL } from "@/lib/config/api";
import type { OrdersResponse, OrderDetailResponse } from "@/types/order";

export async function getOrders(): Promise<OrdersResponse> {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        `${API_BASE_URL}/api/branch-manager/order-customer`,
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
        throw new Error("Failed to fetch orders");
    }

    return response.json();
}

export async function getOrderById(id: string): Promise<OrderDetailResponse> {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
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

    if (!response.ok) {
        throw new Error("Failed to fetch order details");
    }

    return response.json();
}

export async function updateOrderStatus(
    id: string,
    orderStatus: "diproses" | "sedang_loading" | "dalam_perjalanan" | "tiba_di_tujuan" | "sedang_dibongkar" | "selesai"
) {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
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

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update order status");
    }

    return response.json();
}

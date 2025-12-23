"use server";

import { getAuthToken } from "./auth";
import type { SalesResponse, SaleDetailResponse } from "@/types/sale";

export async function getSales(): Promise<SalesResponse> {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        "https://mekarjs-erp-core-service.yogawanadityapratama.com/api/branch-manager/sale",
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
        throw new Error("Failed to fetch sales");
    }

    return response.json();
}

export async function getSaleById(id: string): Promise<SaleDetailResponse> {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        `https://mekarjs-erp-core-service.yogawanadityapratama.com/api/branch-manager/sale/${id}`,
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
        throw new Error("Failed to fetch sale details");
    }

    return response.json();
}

export async function createSale(data: {
    customerId: string;
    productId: string;
    jumlah: number;
}) {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        "https://mekarjs-erp-core-service.yogawanadityapratama.com/api/branch-manager/sale",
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
        throw new Error(errorData.message || "Failed to create sale");
    }

    return response.json();
}

export async function updateSale(
    id: string,
    data: {
        customerId: string;
        productId: string;
        jumlah: number;
    }
): Promise<SaleDetailResponse> {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        `https://mekarjs-erp-core-service.yogawanadityapratama.com/api/branch-manager/sale/${id}`,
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
        throw new Error(errorData.message || "Failed to update sale");
    }

    return response.json();
}

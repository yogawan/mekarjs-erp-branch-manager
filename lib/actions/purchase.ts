"use server";

import { getAuthToken } from "./auth";
import type { PurchasesResponse, PurchaseDetailResponse } from "@/types/purchase";

export async function getPurchases(): Promise<PurchasesResponse> {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        "https://mekarjs-erp-core-service.yogawanadityapratama.com/api/branch-manager/purchase",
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
        throw new Error("Failed to fetch purchases");
    }

    return response.json();
}

export async function getPurchaseById(id: string): Promise<PurchaseDetailResponse> {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        `https://mekarjs-erp-core-service.yogawanadityapratama.com/api/branch-manager/purchase/${id}`,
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
        throw new Error("Failed to fetch purchase details");
    }

    return response.json();
}

export async function createPurchase(data: {
    supplierId: string;
    namaMaterial: string;
    unit: string;
    hargaPerUnit: number;
    jumlah: number;
}): Promise<PurchaseDetailResponse> {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        "https://mekarjs-erp-core-service.yogawanadityapratama.com/api/branch-manager/purchase",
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
        throw new Error(errorData.message || "Failed to create purchase");
    }

    return response.json();
}

export async function updatePurchase(
    id: string,
    data: {
        supplierId: string;
        namaMaterial: string;
        unit: string;
        hargaPerUnit: number;
        jumlah: number;
    }
): Promise<PurchaseDetailResponse> {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        `https://mekarjs-erp-core-service.yogawanadityapratama.com/api/branch-manager/purchase/${id}`,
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
        throw new Error(errorData.message || "Failed to update purchase");
    }

    return response.json();
}

"use server";

import { getAuthToken } from "./auth";
import { API_BASE_URL } from "@/lib/config/api";
import type { InventoryMovementResponse, InventoryMovementDetailResponse } from "@/types/inventoryMovement";

export async function getInventoryMovements(): Promise<InventoryMovementResponse> {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        `${API_BASE_URL}/api/branch-manager/inventory-movement`,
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
        throw new Error("Failed to fetch inventory movements");
    }

    return response.json();
}

export async function createInventoryMovement(data: {
    produkId: string;
    tipe: string;
    jumlah: number;
    gudangAsalId?: string;
    gudangTujuanId?: string;
    gudangId?: string;
    catatan?: string;
}) {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        `${API_BASE_URL}/api/branch-manager/inventory-movement`,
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
        throw new Error(errorData.message || "Failed to create inventory movement");
    }

    return response.json();
}

export async function getInventoryMovementById(id: string): Promise<InventoryMovementDetailResponse> {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        `${API_BASE_URL}/api/branch-manager/inventory-movement/${id}`,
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
        throw new Error("Failed to fetch inventory movement details");
    }

    return response.json();
}

export async function updateInventoryMovement(
    id: string,
    data: {
        produkId: string;
        tipe: string;
        jumlah: number;
        gudangAsalId?: string;
        gudangTujuanId?: string;
        gudangId?: string;
        catatan?: string;
    }
) {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        `${API_BASE_URL}/api/branch-manager/inventory-movement/${id}`,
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
        throw new Error(errorData.message || "Failed to update inventory movement");
    }

    return response.json();
}

export async function deleteInventoryMovement(id: string) {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        `${API_BASE_URL}/api/branch-manager/inventory-forecast/${id}`,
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
        throw new Error(errorData.message || "Failed to delete inventory movement");
    }

    return response.json();
}

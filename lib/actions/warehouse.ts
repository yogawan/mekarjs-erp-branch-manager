"use server";

import { getAuthToken } from "./auth";
import { API_BASE_URL } from "@/lib/config/api";
import type { WarehousesResponse, WarehouseCreateResponse, WarehouseDetailResponse } from "@/types/warehouse";

export async function getWarehouses(): Promise<WarehousesResponse> {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        `${API_BASE_URL}/api/branch-manager/warehouse`,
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
        throw new Error("Failed to fetch warehouses");
    }

    return response.json();
}

export async function createWarehouse(data: {
    nama: string;
    kode: string;
    alamat: string;
    deskripsi: string;
}): Promise<WarehouseCreateResponse> {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        `${API_BASE_URL}/api/branch-manager/warehouse`,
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
        throw new Error(errorData.message || "Failed to create warehouse");
    }

    return response.json();
}

export async function getWarehouseById(id: string): Promise<WarehouseDetailResponse> {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        `${API_BASE_URL}/api/branch-manager/warehouse/${id}`,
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
        throw new Error("Failed to fetch warehouse details");
    }

    return response.json();
}

export async function updateWarehouse(
    id: string,
    data: {
        nama: string;
        kode: string;
        alamat: string;
        deskripsi: string;
    }
) {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        `${API_BASE_URL}/api/branch-manager/warehouse/${id}`,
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
        throw new Error(errorData.message || "Failed to update warehouse");
    }

    return response.json();
}

export async function deleteWarehouse(id: string) {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        `${API_BASE_URL}/api/branch-manager/warehouse/${id}`,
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
        throw new Error(errorData.message || "Failed to delete warehouse");
    }

    return response.json();
}




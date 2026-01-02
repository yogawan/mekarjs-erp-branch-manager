"use server";

import { getAuthToken } from "./auth";
import { API_BASE_URL } from "@/lib/config/api";
import type { EmployeesResponse, EmployeeDetailResponse } from "@/types/employee";

export async function getEmployees(): Promise<EmployeesResponse> {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        `${API_BASE_URL}/api/branch-manager/employee`,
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
        throw new Error("Failed to fetch employees");
    }

    return response.json();
}

export async function createEmployee(data: {
    cabangId: string;
    nama: string;
    email: string;
    telepon: string;
    alamat: string;
    gaji: number;
    tanggalMasuk: string;
    status: string;
}) {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        `${API_BASE_URL}/api/branch-manager/employee`,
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
        throw new Error(errorData.message || "Failed to create employee");
    }

    return response.json();
}

export async function getEmployeeById(id: string): Promise<EmployeeDetailResponse> {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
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

    if (!response.ok) {
        throw new Error("Failed to fetch employee details");
    }

    return response.json();
}

export async function updateEmployee(
    id: string,
    data: {
        cabangId: string;
        nama: string;
        email: string;
        telepon: string;
        alamat: string;
        gaji: number;
        tanggalMasuk: string;
        status: string;
    }
) {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const response = await fetch(
        `${API_BASE_URL}/api/branch-manager/employee/${id}`,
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
        throw new Error(errorData.message || "Failed to update employee");
    }

    return response.json();
}

export async function deleteEmployee(id: string) {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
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

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete employee");
    }

    return response.json();
}

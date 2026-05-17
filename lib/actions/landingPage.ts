"use server";

import { API_BASE_URL } from "@/lib/config/api";
import type {
  CreateLandingPageData,
  LandingPage,
  LandingPageResponse,
  UpdateLandingPageData,
} from "@/types/landingPage";
import { getAuthToken } from "./auth";

const BASE_URL = `${API_BASE_URL}/api/branch-manager/landing-page`;

type LandingPageOperation = "get" | "create" | "update";

type LandingPageErrorBody = {
  message?: string;
};

class LandingPageActionError extends Error {
  status: number;
  operation: LandingPageOperation;

  constructor(
    status: number,
    operation: LandingPageOperation,
    message: string,
  ) {
    super(message);
    this.name = "LandingPageActionError";
    this.status = status;
    this.operation = operation;
  }
}

function mapLandingPageErrorMessage(
  status: number,
  errorBody?: LandingPageErrorBody,
  operation?: LandingPageOperation,
): string {
  if (status === 400) {
    if (operation === "create") {
      return (
        errorBody?.message ||
        "Landing page sudah ada atau payload belum lengkap"
      );
    }

    return errorBody?.message || "Payload landing page tidak valid";
  }

  if (status === 401) {
    return "Session Anda telah berakhir, silakan login kembali";
  }

  if (status === 404) {
    if (operation === "get") {
      return "Landing page belum pernah dibuat, silakan buat yang baru";
    }

    if (operation === "update") {
      return "Landing page belum pernah dibuat. Gunakan create terlebih dahulu";
    }

    return errorBody?.message || "Landing page tidak ditemukan";
  }

  if (status === 405) {
    return "Method tidak diizinkan";
  }

  if (status >= 500) {
    return "Kesalahan server, coba lagi nanti";
  }

  return errorBody?.message || "Terjadi kesalahan saat memproses landing page";
}

async function safeJsonParse(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch (_error) {
    throw new Error("Response format tidak valid dari server");
  }
}

function isLandingPage(value: unknown): value is LandingPage {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const landingPage = value as Record<string, unknown>;

  return (
    typeof landingPage._id === "string" &&
    typeof landingPage.createdAt === "string" &&
    typeof landingPage.updatedAt === "string" &&
    typeof landingPage.navbar === "object" &&
    landingPage.navbar !== null &&
    typeof landingPage.hero === "object" &&
    landingPage.hero !== null &&
    typeof landingPage.about === "object" &&
    landingPage.about !== null &&
    typeof landingPage.products === "object" &&
    landingPage.products !== null &&
    typeof landingPage.footer === "object" &&
    landingPage.footer !== null
  );
}

function isLandingPageResponse(value: unknown): value is LandingPageResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const response = value as Record<string, unknown>;

  return (
    typeof response.success === "boolean" &&
    isLandingPage(response.data) &&
    (response.message === undefined || typeof response.message === "string")
  );
}

function assertLandingPageResponse(
  value: unknown,
): asserts value is LandingPageResponse {
  if (!isLandingPageResponse(value)) {
    throw new Error("Response format tidak valid dari server");
  }
}

export async function getLandingPage(): Promise<LandingPageResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new LandingPageActionError(
      401,
      "get",
      "Session Anda telah berakhir, silakan login kembali",
    );
  }

  const response = await fetch(BASE_URL, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const responseData = await safeJsonParse(response);

  if (!response.ok) {
    const errorBody =
      typeof responseData === "object" && responseData !== null
        ? (responseData as LandingPageErrorBody)
        : undefined;

    throw new LandingPageActionError(
      response.status,
      "get",
      mapLandingPageErrorMessage(response.status, errorBody, "get"),
    );
  }

  assertLandingPageResponse(responseData);

  return responseData;
}

export async function createLandingPage(
  data: CreateLandingPageData,
): Promise<LandingPageResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new LandingPageActionError(
      401,
      "create",
      "Session Anda telah berakhir, silakan login kembali",
    );
  }

  const response = await fetch(BASE_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const responseData = await safeJsonParse(response);

  if (response.status !== 201) {
    const errorBody =
      typeof responseData === "object" && responseData !== null
        ? (responseData as LandingPageErrorBody)
        : undefined;

    throw new LandingPageActionError(
      response.status,
      "create",
      mapLandingPageErrorMessage(response.status, errorBody, "create"),
    );
  }

  assertLandingPageResponse(responseData);

  return responseData;
}

export async function updateLandingPage(
  data: UpdateLandingPageData,
): Promise<LandingPageResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new LandingPageActionError(
      401,
      "update",
      "Session Anda telah berakhir, silakan login kembali",
    );
  }

  const response = await fetch(BASE_URL, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const responseData = await safeJsonParse(response);

  if (!response.ok) {
    const errorBody =
      typeof responseData === "object" && responseData !== null
        ? (responseData as LandingPageErrorBody)
        : undefined;

    throw new LandingPageActionError(
      response.status,
      "update",
      mapLandingPageErrorMessage(response.status, errorBody, "update"),
    );
  }

  assertLandingPageResponse(responseData);

  return responseData;
}

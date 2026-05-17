import { API_BASE_URL } from "@/lib/config/api";
import type { BranchManagerProfile, ProfileResponse } from "@/types/profile";
import { getAuthToken } from "./auth";

type ProfileErrorBody = {
  message?: string;
};

export class ProfileActionError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ProfileActionError";
    this.status = status;
  }
}

function mapProfileErrorMessage(
  status: number,
  errorBody?: ProfileErrorBody,
): string {
  if (status === 401) {
    return "Session Anda telah berakhir, silakan login kembali";
  }

  if (status === 403) {
    return (
      errorBody?.message ||
      "Anda tidak memiliki akses untuk melihat profil ini (role tidak sesuai)"
    );
  }

  if (status === 404) {
    return (
      errorBody?.message ||
      "Data profil Anda tidak ditemukan, silakan hubungi administrator"
    );
  }

  if (status === 405) {
    return "Method tidak diizinkan";
  }

  if (status >= 500) {
    return "Kesalahan server, coba lagi nanti";
  }

  return errorBody?.message || "Terjadi kesalahan saat mengambil profil";
}

async function safeJsonParse(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch (_error) {
    throw new Error("Response format tidak valid dari server");
  }
}

function isBranchManagerProfile(value: unknown): value is BranchManagerProfile {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const profile = value as Record<string, unknown>;
  const branch =
    typeof profile.cabangId === "object" && profile.cabangId !== null
      ? (profile.cabangId as Record<string, unknown>)
      : null;

  return (
    typeof profile._id === "string" &&
    typeof profile.nama === "string" &&
    typeof profile.email === "string" &&
    typeof profile.isActive === "boolean" &&
    typeof profile.createdAt === "string" &&
    typeof profile.updatedAt === "string" &&
    branch !== null &&
    typeof branch._id === "string" &&
    typeof branch.namaCabang === "string" &&
    typeof branch.kodeCabang === "string"
  );
}

function isProfileResponse(value: unknown): value is ProfileResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const response = value as Record<string, unknown>;

  return (
    typeof response.message === "string" &&
    isBranchManagerProfile(response.branchManager)
  );
}

/**
 * Fetches the authenticated branch manager profile from the bearer token.
 * Returns 200 on success and throws a status-aware error for 401, 403, 404, 405, and 500 responses.
 */
export async function getProfile(): Promise<ProfileResponse> {
  const token = await getAuthToken();

  if (!token) {
    throw new ProfileActionError(
      401,
      "Session Anda telah berakhir, silakan login kembali",
    );
  }

  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/account/profile`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store", // Always get fresh data
    },
  );

  const responseData = await safeJsonParse(response);

  if (!response.ok) {
    const errorBody =
      typeof responseData === "object" && responseData !== null
        ? (responseData as ProfileErrorBody)
        : undefined;

    throw new ProfileActionError(
      response.status,
      mapProfileErrorMessage(response.status, errorBody),
    );
  }

  if (!isProfileResponse(responseData)) {
    throw new Error("Response format tidak valid dari server");
  }

  return responseData;
}

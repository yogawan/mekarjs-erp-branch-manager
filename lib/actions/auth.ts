"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { API_BASE_URL } from "@/lib/config/api";
import type { LoginRequest } from "@/types/auth";

type LoginActionResponseBody = {
  message?: string;
  token?: string;
  branchManager?: unknown;
};

export async function loginAction(_prevState: unknown, formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email dan password harus diisi" };
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/branch-manager/account/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password } as LoginRequest),
      },
    );

    let data: LoginActionResponseBody | null = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      if (response.status === 400) {
        return {
          error:
            data?.message || "Email/password tidak valid atau password salah",
        };
      }
      if (response.status === 404) {
        return {
          error: data?.message || "Akun branch manager tidak ditemukan",
        };
      }
      if (response.status === 405) {
        return { error: data?.message || "Method tidak diizinkan" };
      }
      if (response.status >= 500) {
        return { error: data?.message || "Kesalahan internal server" };
      }
      return { error: data?.message || `Login gagal (${response.status})` };
    }

    if (!data?.token || data.branchManager === undefined) {
      return { error: "Response login tidak valid dari server" };
    }

    // Set httpOnly cookie di server
    const cookieStore = await cookies();
    cookieStore.set("auth_token", data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 hari
    });

    // Simpan data branch manager
    cookieStore.set("branch_manager", JSON.stringify(data.branchManager), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });
  } catch (_error: unknown) {
    return { error: "Terjadi kesalahan server" };
  }

  // Redirect di luar try-catch
  redirect("/dashboard-keuangan");
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete("auth_token");
  cookieStore.delete("branch_manager");
  redirect("/");
}

export async function getAuthToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token");
  return token?.value || null;
}

export async function getBranchManager(): Promise<
  import("@/types/profile").BranchManagerProfile | null
> {
  const cookieStore = await cookies();
  const branchManager = cookieStore.get("branch_manager");
  if (!branchManager?.value) return null;
  try {
    return JSON.parse(branchManager.value);
  } catch {
    return null;
  }
}

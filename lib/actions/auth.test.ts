import { beforeEach, describe, expect, it, vi } from "vitest";

const mockCookieGet = vi.hoisted(() => vi.fn());
const mockCookieSet = vi.hoisted(() => vi.fn());
const mockCookieDelete = vi.hoisted(() => vi.fn());
const mockRedirect = vi.hoisted(() => vi.fn());

vi.mock("next/headers", () => ({
  cookies: vi.fn(() =>
    Promise.resolve({
      set: mockCookieSet,
      get: mockCookieGet,
      delete: mockCookieDelete,
      getAll: vi.fn(),
      has: vi.fn(),
    }),
  ),
}));

vi.mock("next/navigation", () => ({
  redirect: mockRedirect,
}));

const mockFetch = vi.fn();
global.fetch = mockFetch;

beforeEach(() => {
  vi.clearAllMocks();
  mockCookieGet.mockReturnValue(undefined);
});

import {
  getAuthToken,
  getBranchManager,
  loginAction,
  logoutAction,
} from "@/lib/actions/auth";

describe("auth actions", () => {
  describe("loginAction", () => {
    it("returns error when email is missing", async () => {
      const formData = new FormData();
      formData.set("password", "pass123");

      const result = await loginAction(null, formData);
      expect(result).toEqual({ error: "Email dan password harus diisi" });
    });

    it("returns error when password is missing", async () => {
      const formData = new FormData();
      formData.set("email", "test@test.com");

      const result = await loginAction(null, formData);
      expect(result).toEqual({ error: "Email dan password harus diisi" });
    });

    it("successfully logs in and redirects", async () => {
      const formData = new FormData();
      formData.set("email", "test@test.com");
      formData.set("password", "pass123");

      mockFetch.mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            token: "auth-token-123",
            branchManager: { _id: "1", nama: "Manager" },
          }),
      } as Response);

      await loginAction(null, formData);

      expect(mockCookieSet).toHaveBeenCalledWith(
        "auth_token",
        "auth-token-123",
        expect.any(Object),
      );
      expect(mockCookieSet).toHaveBeenCalledWith(
        "branch_manager",
        JSON.stringify({ _id: "1", nama: "Manager" }),
        expect.any(Object),
      );
      expect(mockRedirect).toHaveBeenCalledWith("/dashboard-keuangan");
    });

    it("returns error on 400 response", async () => {
      const formData = new FormData();
      formData.set("email", "test@test.com");
      formData.set("password", "wrong");

      mockFetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ message: "Invalid credentials" }),
      } as Response);

      const result = await loginAction(null, formData);
      expect(result).toEqual({ error: "Invalid credentials" });
    });

    it("returns error on 404 response", async () => {
      const formData = new FormData();
      formData.set("email", "test@test.com");
      formData.set("password", "pass123");

      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      } as Response);

      const result = await loginAction(null, formData);
      expect(result).toEqual({
        error: "Akun branch manager tidak ditemukan",
      });
    });

    it("returns error on 500 response", async () => {
      const formData = new FormData();
      formData.set("email", "test@test.com");
      formData.set("password", "pass123");

      mockFetch.mockResolvedValue({
        ok: false,
        status: 500,
        json: () => Promise.resolve({}),
      } as Response);

      const result = await loginAction(null, formData);
      expect(result).toEqual({ error: "Kesalahan internal server" });
    });

    it("returns error when response has missing token", async () => {
      const formData = new FormData();
      formData.set("email", "test@test.com");
      formData.set("password", "pass123");

      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ branchManager: { _id: "1" } }),
      } as Response);

      const result = await loginAction(null, formData);
      expect(result).toEqual({
        error: "Response login tidak valid dari server",
      });
    });

    it("returns error on network failure", async () => {
      const formData = new FormData();
      formData.set("email", "test@test.com");
      formData.set("password", "pass123");

      mockFetch.mockRejectedValue(new Error("Network error"));

      const result = await loginAction(null, formData);
      expect(result).toEqual({ error: "Terjadi kesalahan server" });
    });

    it("returns error on invalid JSON response", async () => {
      const formData = new FormData();
      formData.set("email", "test@test.com");
      formData.set("password", "pass123");

      mockFetch.mockResolvedValue({
        ok: false,
        status: 405,
        json: () => Promise.reject(new Error("Invalid JSON")),
      } as Response);

      const result = await loginAction(null, formData);
      expect(result).toEqual({ error: "Method tidak diizinkan" });
    });
  });

  describe("logoutAction", () => {
    it("deletes cookies and redirects", async () => {
      await logoutAction();

      expect(mockCookieDelete).toHaveBeenCalledWith("auth_token");
      expect(mockCookieDelete).toHaveBeenCalledWith("branch_manager");
      expect(mockRedirect).toHaveBeenCalledWith("/");
    });
  });

  describe("getAuthToken", () => {
    it("returns token when present", async () => {
      mockCookieGet.mockReturnValue({ value: "my-token" });

      const token = await getAuthToken();
      expect(token).toBe("my-token");
    });

    it("returns null when no token", async () => {
      mockCookieGet.mockReturnValue(undefined);

      const token = await getAuthToken();
      expect(token).toBeNull();
    });
  });

  describe("getBranchManager", () => {
    it("returns parsed branch manager", async () => {
      const manager = { _id: "1", nama: "Manager" };
      mockCookieGet.mockReturnValue({
        value: JSON.stringify(manager),
      });

      const result = await getBranchManager();
      expect(result).toEqual(manager);
    });

    it("returns null when cookie not present", async () => {
      mockCookieGet.mockReturnValue(undefined);

      const result = await getBranchManager();
      expect(result).toBeNull();
    });

    it("returns null on invalid JSON", async () => {
      mockCookieGet.mockReturnValue({ value: "not-json" });

      const result = await getBranchManager();
      expect(result).toBeNull();
    });
  });
});

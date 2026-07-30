import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetAuthToken = vi.hoisted(() => vi.fn());
const mockFetch = vi.hoisted(() => vi.fn());

vi.mock("@/lib/actions/auth", () => ({
  getAuthToken: mockGetAuthToken,
}));

beforeEach(() => {
  vi.clearAllMocks();
  mockGetAuthToken.mockResolvedValue("test-token");
  global.fetch = mockFetch;
});

import { getProfile, ProfileActionError } from "@/lib/actions/profile";

const BASE = "https://api.test.com/api/branch-manager/account/profile";

const makeValidProfile = () => ({
  message: "Profil ditemukan",
  branchManager: {
    _id: "1",
    nama: "Manager",
    email: "manager@test.com",
    isActive: true,
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z",
    cabangId: {
      _id: "branch1",
      namaCabang: "Cabang A",
      kodeCabang: "CBG-A",
    },
  },
});

describe("profile actions", () => {
  describe("getProfile", () => {
    it("fetches profile successfully", async () => {
      const validProfile = makeValidProfile();
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(validProfile),
      } as Response);

      const result = await getProfile();
      expect(result).toEqual(validProfile);
      expect(mockFetch).toHaveBeenCalledWith(BASE, expect.any(Object));
    });

    it("throws ProfileActionError when no token", async () => {
      mockGetAuthToken.mockResolvedValue(null);
      await expect(getProfile()).rejects.toThrow(ProfileActionError);
      await expect(getProfile()).rejects.toThrow(
        "Session Anda telah berakhir, silakan login kembali",
      );
    });

    it("throws ProfileActionError on 401", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 401,
        json: () => Promise.resolve({}),
      } as Response);
      try {
        await getProfile();
      } catch (err) {
        expect(err).toBeInstanceOf(ProfileActionError);
        expect((err as ProfileActionError).status).toBe(401);
      }
    });

    it("throws ProfileActionError on 403", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 403,
        json: () => Promise.resolve({}),
      } as Response);
      try {
        await getProfile();
      } catch (err) {
        expect(err).toBeInstanceOf(ProfileActionError);
        expect((err as ProfileActionError).status).toBe(403);
        expect((err as ProfileActionError).message).toContain(
          "Anda tidak memiliki akses",
        );
      }
    });

    it("throws ProfileActionError on 404", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({}),
      } as Response);
      try {
        await getProfile();
      } catch (err) {
        expect(err).toBeInstanceOf(ProfileActionError);
        expect((err as ProfileActionError).status).toBe(404);
      }
    });

    it("throws ProfileActionError on 500", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 500,
        json: () => Promise.resolve({}),
      } as Response);
      try {
        await getProfile();
      } catch (err) {
        expect(err).toBeInstanceOf(ProfileActionError);
        expect((err as ProfileActionError).status).toBe(500);
      }
    });

    it("throws when response format is invalid", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ invalid: true }),
      } as Response);
      await expect(getProfile()).rejects.toThrow(
        "Response format tidak valid dari server",
      );
    });
  });
});

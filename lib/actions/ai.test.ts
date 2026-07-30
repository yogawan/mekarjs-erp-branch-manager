import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetAuthToken = vi.hoisted(() => vi.fn());
const mockFetch = vi.hoisted(() => vi.fn());

vi.mock("@/lib/actions/auth", () => ({
  getAuthToken: mockGetAuthToken,
}));

const mockConsoleError = vi.fn();
vi.spyOn(console, "error").mockImplementation(mockConsoleError);

beforeEach(() => {
  vi.clearAllMocks();
  mockGetAuthToken.mockResolvedValue("test-token");
  global.fetch = mockFetch;
});

import { askGemini, askGroq } from "@/lib/actions/ai";

describe("ai actions", () => {
  describe("askGroq", () => {
    it("returns Groq response", async () => {
      const groqResponse = {
        status: "success",
        responseMekarJSLLM: "Hello from Groq",
      };
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve(groqResponse),
      } as Response);

      const result = await askGroq("Halo");
      expect(result).toEqual(groqResponse);
    });

    it("throws on 401", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 401,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(askGroq("Test")).rejects.toThrow(
        "Session Anda telah berakhir, silakan login kembali",
      );
    });

    it("throws on 429", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 429,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(askGroq("Test")).rejects.toThrow(
        "Kuota AI telah habis. Silakan coba lagi nanti.",
      );
    });

    it("throws when empty question", async () => {
      mockGetAuthToken.mockResolvedValue("token");
      await expect(askGroq("   ")).rejects.toThrow("Pertanyaan wajib diisi");
    });

    it("throws on invalid response format", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ invalid: true }),
      } as Response);
      await expect(askGroq("Test")).rejects.toThrow(
        "Server mengembalikan format respons Groq yang tidak valid",
      );
    });
  });

  describe("askGemini", () => {
    it("returns Gemini response", async () => {
      const geminiResponse = {
        status: "success",
        responseGemini: "Hello from Gemini",
      };
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve(geminiResponse),
      } as Response);

      const result = await askGemini("Halo");
      expect(result).toEqual(geminiResponse);
    });

    it("throws on 429", async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 429,
        json: () => Promise.resolve({}),
      } as Response);
      await expect(askGemini("Test")).rejects.toThrow(
        "Kuota Gemini telah habis. Coba gunakan Groq sebagai alternatif.",
      );
    });

    it("throws when server returns undefined json", async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve(undefined),
      } as Response);
      await expect(askGemini("Test")).rejects.toThrow(
        "Server mengembalikan format respons yang tidak valid",
      );
    });
  });
});

"use server";

import { API_BASE_URL } from "@/lib/config/api";
import {
  type AIProvider,
  type AssistantErrorResponse,
  type AssistantRequest,
  type GeminiAssistantResponse,
  type GroqAssistantResponse,
  isGeminiAssistantResponse,
  isGroqAssistantResponse,
} from "@/types/ai";
import { getAuthToken } from "./auth";

function mapAIErrorMessage(
  status: number,
  errorBody?: AssistantErrorResponse,
  provider?: AIProvider,
): string {
  const defaultMessage =
    errorBody?.message ||
    errorBody?.error ||
    "Terjadi kesalahan pada AI Assistant";

  switch (status) {
    case 400:
      return errorBody?.message || "Pertanyaan wajib diisi";
    case 401:
      return "Session Anda telah berakhir, silakan login kembali";
    case 403:
      return "Maaf, Anda tidak memiliki akses ke AI Assistant (role tidak diizinkan)";
    case 429:
      return provider === "gemini"
        ? "Kuota Gemini telah habis. Coba gunakan Groq sebagai alternatif."
        : "Kuota AI telah habis. Silakan coba lagi nanti.";
    case 405:
      return "Method tidak diizinkan (endpoint AI Assistant salah atau belum aktif)";
    case 500:
      return "Kesalahan server, coba lagi nanti";
    default:
      return defaultMessage;
  }
}

async function safeJsonParse(response: Response): Promise<unknown | undefined> {
  try {
    return await response.json();
  } catch (_error) {
    return undefined;
  }
}

function toAssistantErrorResponse(
  value: unknown,
): AssistantErrorResponse | undefined {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }

  const body = value as Record<string, unknown>;
  const result: AssistantErrorResponse = {};

  if (typeof body.message === "string") {
    result.message = body.message;
  }

  if (typeof body.error === "string") {
    result.error = body.error;
  }

  return result.message || result.error ? result : undefined;
}

async function askAssistant(
  question: string,
  provider: AIProvider,
): Promise<unknown> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Session Anda telah berakhir, silakan login kembali");
  }

  const normalizedQuestion = question.trim();

  if (!normalizedQuestion) {
    throw new Error("Pertanyaan wajib diisi");
  }

  const requestBody: AssistantRequest = {
    askToAssistant: normalizedQuestion,
  };

  const endpoint =
    provider === "groq" ? "/api/assistant/groq" : "/api/assistant/gemini";

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
    cache: "no-store",
  });

  const responseData = await safeJsonParse(response);

  if (response.status !== 200) {
    console.error(`${provider.toUpperCase()} API Error:`, {
      status: response.status,
      statusText: response.statusText,
      body: responseData ?? "Non-JSON response",
    });

    throw new Error(
      mapAIErrorMessage(
        response.status,
        toAssistantErrorResponse(responseData),
        provider,
      ),
    );
  }

  if (responseData === undefined) {
    throw new Error("Server mengembalikan format respons yang tidak valid");
  }

  return responseData;
}

export async function askGroq(
  question: string,
): Promise<GroqAssistantResponse> {
  const responseData = await askAssistant(question, "groq");

  if (!isGroqAssistantResponse(responseData)) {
    throw new Error(
      "Server mengembalikan format respons Groq yang tidak valid",
    );
  }

  return responseData;
}

export async function askGemini(
  question: string,
): Promise<GeminiAssistantResponse> {
  const responseData = await askAssistant(question, "gemini");

  if (!isGeminiAssistantResponse(responseData)) {
    throw new Error(
      "Server mengembalikan format respons Gemini yang tidak valid",
    );
  }

  return responseData;
}

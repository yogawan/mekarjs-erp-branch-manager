// @/types/ai.ts

export interface AssistantRequest {
  askToAssistant: string;
}

export interface GroqAssistantResponse {
  status: string;
  responseMekarJSLLM: string;
}

export interface GeminiAssistantResponse {
  status: string;
  responseGemini: string;
}

export interface AssistantErrorResponse {
  message?: string;
  error?: string;
}

export type AssistantResponse = GroqAssistantResponse | GeminiAssistantResponse;

export function isGroqAssistantResponse(
  value: unknown,
): value is GroqAssistantResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.status === "string" &&
    typeof candidate.responseMekarJSLLM === "string"
  );
}

export function isGeminiAssistantResponse(
  value: unknown,
): value is GeminiAssistantResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.status === "string" &&
    typeof candidate.responseGemini === "string"
  );
}

export interface Message {
  id: string;
  role: "user" | "ai";
  content: string;
  timestamp: Date;
  provider?: "groq" | "gemini";
}

export type AIProvider = "groq" | "gemini";

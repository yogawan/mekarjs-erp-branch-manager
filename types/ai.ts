// @/types/ai.ts

export interface AIRequest {
    askToMekarJSLLM: string;
}

export interface AIResponse {
    status: string;
    responseMekarJSLLM: string;
}

export interface Message {
    id: string;
    role: "user" | "ai";
    content: string;
    timestamp: Date;
    provider?: "groq" | "gemini";
}

export type AIProvider = "groq" | "gemini";

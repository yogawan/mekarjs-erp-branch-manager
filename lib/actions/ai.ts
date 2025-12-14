"use server";

import { getAuthToken } from "./auth";
import type { AIRequest, AIResponse } from "@/types/ai";

const BASE_URL = "https://mekarjs-erp-core-service.yogawanadityapratama.com";

export async function askGroq(question: string): Promise<AIResponse> {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const requestBody: AIRequest = {
        askToMekarJSLLM: question,
    };

    const response = await fetch(`${BASE_URL}/api/ai-llm/groq`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
        cache: "no-store",
    });

    if (!response.ok) {
        const errorText = await response.text();
        console.error("Groq API Error:", {
            status: response.status,
            statusText: response.statusText,
            body: errorText,
        });
        throw new Error(
            `Failed to get response from Groq AI: ${response.status} ${response.statusText}`,
        );
    }

    return response.json();
}

export async function askGemini(question: string): Promise<AIResponse> {
    const token = await getAuthToken();

    if (!token) {
        throw new Error("Unauthorized");
    }

    const requestBody: AIRequest = {
        askToMekarJSLLM: question,
    };

    const response = await fetch(`${BASE_URL}/api/ai-llm/gemini`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
        cache: "no-store",
    });

    if (!response.ok) {
        const errorText = await response.text();
        console.error("Gemini API Error:", {
            status: response.status,
            statusText: response.statusText,
            body: errorText,
        });
        throw new Error(
            `Failed to get response from Gemini AI: ${response.status} ${response.statusText}`,
        );
    }

    return response.json();
}


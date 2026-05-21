import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { API_BASE_URL } from "@/lib/config/api";
import type { AIProvider, AssistantRequest } from "@/types/ai";

function getProviderFromPath(pathname: string): AIProvider | null {
  const provider = pathname.split("/").at(-1);

  if (provider === "groq" || provider === "gemini") {
    return provider;
  }

  return null;
}

function isAssistantRequest(value: unknown): value is AssistantRequest {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return typeof candidate.askToAssistant === "string";
}

function toJsonPayload(text: string): unknown | undefined {
  if (!text) {
    return undefined;
  }

  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export async function POST(request: NextRequest) {
  const provider = getProviderFromPath(request.nextUrl.pathname);

  if (!provider) {
    return NextResponse.json(
      { message: "Provider AI tidak valid" },
      { status: 404 },
    );
  }

  const token = request.cookies.get("auth_token")?.value;

  if (!token) {
    return NextResponse.json(
      { message: "Session Anda telah berakhir, silakan login kembali" },
      { status: 401 },
    );
  }

  let requestBody: unknown;

  try {
    requestBody = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Body request tidak valid" },
      { status: 400 },
    );
  }

  if (!isAssistantRequest(requestBody)) {
    return NextResponse.json(
      { message: "Pertanyaan wajib diisi" },
      { status: 400 },
    );
  }

  const normalizedQuestion = requestBody.askToAssistant.trim();

  if (!normalizedQuestion) {
    return NextResponse.json(
      { message: "Pertanyaan wajib diisi" },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/assistant/${provider}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ askToAssistant: normalizedQuestion }),
      cache: "no-store",
    });

    const responseText = await response.text();
    const responseData = toJsonPayload(responseText);

    if (responseData !== undefined) {
      return NextResponse.json(responseData, { status: response.status });
    }

    return NextResponse.json(
      {
        message:
          response.ok && !responseText
            ? "Server mengembalikan format respons yang tidak valid"
            : responseText || "Terjadi kesalahan pada AI Assistant",
      },
      { status: response.ok ? 502 : response.status },
    );
  } catch {
    return NextResponse.json(
      { message: "Kesalahan server, coba lagi nanti" },
      { status: 500 },
    );
  }
}

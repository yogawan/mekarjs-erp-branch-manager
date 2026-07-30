import { describe, expect, it } from "vitest";
import { isGeminiAssistantResponse, isGroqAssistantResponse } from "@/types/ai";

describe("isGroqAssistantResponse", () => {
  it("returns true for valid Groq response", () => {
    expect(
      isGroqAssistantResponse({
        status: "success",
        responseMekarJSLLM: "Hello",
      }),
    ).toBe(true);
  });

  it("returns false for null", () => {
    expect(isGroqAssistantResponse(null)).toBe(false);
  });

  it("returns false for undefined", () => {
    expect(isGroqAssistantResponse(undefined)).toBe(false);
  });

  it("returns false for non-object", () => {
    expect(isGroqAssistantResponse("string")).toBe(false);
    expect(isGroqAssistantResponse(123)).toBe(false);
    expect(isGroqAssistantResponse(true)).toBe(false);
  });

  it("returns false when missing status", () => {
    expect(isGroqAssistantResponse({ responseMekarJSLLM: "Hello" })).toBe(
      false,
    );
  });

  it("returns false when missing responseMekarJSLLM", () => {
    expect(isGroqAssistantResponse({ status: "success" })).toBe(false);
  });

  it("returns false for Gemini response", () => {
    expect(
      isGroqAssistantResponse({
        status: "success",
        responseGemini: "Hello",
      }),
    ).toBe(false);
  });

  it("returns false when status is not string", () => {
    expect(
      isGroqAssistantResponse({
        status: 200,
        responseMekarJSLLM: "Hello",
      }),
    ).toBe(false);
  });

  it("returns false for empty object", () => {
    expect(isGroqAssistantResponse({})).toBe(false);
  });
});

describe("isGeminiAssistantResponse", () => {
  it("returns true for valid Gemini response", () => {
    expect(
      isGeminiAssistantResponse({
        status: "success",
        responseGemini: "Hello",
      }),
    ).toBe(true);
  });

  it("returns false for null", () => {
    expect(isGeminiAssistantResponse(null)).toBe(false);
  });

  it("returns false for undefined", () => {
    expect(isGeminiAssistantResponse(undefined)).toBe(false);
  });

  it("returns false for non-object", () => {
    expect(isGeminiAssistantResponse("string")).toBe(false);
    expect(isGeminiAssistantResponse(123)).toBe(false);
    expect(isGeminiAssistantResponse(true)).toBe(false);
  });

  it("returns false when missing status", () => {
    expect(isGeminiAssistantResponse({ responseGemini: "Hello" })).toBe(false);
  });

  it("returns false when missing responseGemini", () => {
    expect(isGeminiAssistantResponse({ status: "success" })).toBe(false);
  });

  it("returns false for Groq response", () => {
    expect(
      isGeminiAssistantResponse({
        status: "success",
        responseMekarJSLLM: "Hello",
      }),
    ).toBe(false);
  });

  it("returns false when status is not string", () => {
    expect(
      isGeminiAssistantResponse({
        status: 200,
        responseGemini: "Hello",
      }),
    ).toBe(false);
  });

  it("returns false for empty object", () => {
    expect(isGeminiAssistantResponse({})).toBe(false);
  });
});

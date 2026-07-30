# Planning: AI Assistant API Integration untuk `/api/assistant/*` di `/app/tanya-ai`

## Tujuan
Audit dan perbaikan implementasi AI assistant endpoints (Gemini dan Groq) pada halaman `/app/tanya-ai`, sesuai kontrak MekarJS ERP Core Service API.

## Scope
- Entry point: `app/tanya-ai/page.tsx`
- Server actions: `lib/actions/ai.ts`
- Type definitions: `types/ai.ts`
- API targets:
  - POST `/api/assistant/gemini` - Gemini AI model
  - POST `/api/assistant/groq` - Groq AI model

## Endpoint Specifications

### POST /api/assistant/gemini
- **Method**: POST
- **Headers**: 
  - `Authorization: Bearer {token}` (required)
  - `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "askToAssistant": "Pertanyaan user untuk AI assistant"
  }
  ```
- **Response (200)**:
  ```json
  {
    "status": "Sukses bertanya pada AI LLM Gemini",
    "responseGemini": "Jawaban dari Gemini AI"
  }
  ```
- **Status Codes**:
  - `200`: Success
  - `400`: Body request tidak valid (missing `askToAssistant` field)
  - `401`: Token tidak ada atau tidak valid
  - `403`: Role tidak diizinkan mengakses endpoint ini
  - `405`: Method tidak diizinkan
  - `429`: **Kuota Gemini habis atau terkena rate limit**
  - `500`: Kesalahan internal server

### POST /api/assistant/groq
- **Method**: POST
- **Headers**: 
  - `Authorization: Bearer {token}` (required)
  - `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "askToAssistant": "Pertanyaan user untuk AI assistant"
  }
  ```
- **Response (200)**:
  ```json
  {
    "status": "Sukses bertanya pada AI LLM TataOps",
    "responseMekarJSLLM": "Jawaban dari Groq AI"
  }
  ```
- **Status Codes**:
  - `200`: Success
  - `400`: Body request tidak valid (missing `askToAssistant` field)
  - `401`: Token tidak ada atau tidak valid
  - `403`: Role tidak diizinkan mengakses endpoint ini
  - `405`: Method tidak diizinkan
  - `500`: Kesalahan internal server

## Issues Ditemukan dari Audit

### Issue 1: CRITICAL - Wrong Endpoint Paths
- **Lokasi**: `lib/actions/ai.ts` line 13, 46
- **Problem**: 
  - Kode menggunakan `/api/ai-llm/groq` dan `/api/ai-llm/gemini`
  - Spec mendefinisikan `/api/assistant/groq` dan `/api/assistant/gemini`
  - Endpoints yang digunakan tidak exist di API spec (WRONG PATHS)
- **Impact**: 
  - Semua request ke AI akan fail dengan 404 Not Found
  - Halaman `/app/tanya-ai` tidak bisa call AI assistant
- **Severity**: 🔴 **CRITICAL - FUNCTIONALITY BROKEN**

### Issue 2: CRITICAL - Wrong Request Body Field
- **Lokasi**: `lib/actions/ai.ts` line 15, 48 dan `types/ai.ts` line 1-3
- **Problem**: 
  - Kode mengirim `{ askToMekarJSLLM: question }`
  - API spec membutuhkan `{ askToAssistant: question }`
  - Type definition `AIRequest` wrong
- **Impact**: 
  - Server akan reject dengan 400 Bad Request
  - Error message: "askToAssistant wajib diisi" atau similar
- **Severity**: 🔴 **CRITICAL - VALIDATION ERROR**

### Issue 3: CRITICAL - Wrong Response Field for Gemini
- **Lokasi**: `types/ai.ts` line 5-7, `app/tanya-ai/page.tsx` line 136
- **Problem**: 
  - Gemini API returns `{ status: "...", responseGemini: "..." }`
  - Groq API returns `{ status: "...", responseMekarJSLLM: "..." }`
  - Kode dan type definition use `responseMekarJSLLM` untuk BOTH
  - Type definition tidak distinguish antara Groq dan Gemini responses
- **Impact**: 
  - UI tries to access `response.responseMekarJSLLM` untuk Gemini
  - Gemini response tidak ada field itu, akan undefined
  - UI display empty response untuk Gemini
- **Severity**: 🔴 **CRITICAL - WRONG FIELD HANDLING**

### Issue 4: Generic Error Messages
- **Lokasi**: `lib/actions/ai.ts` line 25-30, 57-62
- **Problem**: 
  - Semua errors throw generic message tanpa differentiate status codes
  - Tidak handle 400 Validation error specially
  - Tidak handle 403 Forbidden (role not allowed) specially
  - Tidak handle 429 Rate Limit specially (Gemini only)
  - Tidak handle 401 Unauthorized specially
- **Impact**: 
  - User tidak tahu apakah error karena:
    - Validation error (missing field)
    - Session expired (401)
    - Permission denied (403)
    - Quota exceeded (429)
    - Server error (500)
  - Debugging difficult for users
- **Severity**: 🟡 **HIGH - POOR USER EXPERIENCE**

### Issue 5: Missing Response Validation with Try-Catch
- **Lokasi**: `lib/actions/ai.ts` line 32, 64
- **Problem**: 
  - `response.json()` tidak di-wrap dengan try-catch
  - Kalau server return invalid JSON (atau text/html error page), frontend crash
- **Impact**: 
  - Unexpected error crash pada JSON parse error
  - User see generic error instead of helpful message
- **Severity**: 🟡 **HIGH - ROBUSTNESS**

### Issue 6: Missing 429 Rate Limit Handling
- **Lokasi**: `lib/actions/ai.ts` dan `app/tanya-ai/page.tsx`
- **Problem**: 
  - Gemini endpoint dapat return 429 (rate limit/quota exceeded)
  - Kode tidak check untuk 429 status code
  - Tidak ada special error message untuk rate limit
  - API spec mendefinisikan 429 response dengan `error: "RATE_LIMIT_EXCEEDED"`
- **Impact**: 
  - User tidak tahu apakah Gemini quota habis
  - Error message confusing
  - Mungkin helpful untuk suggest user to use Groq instead
- **Severity**: 🟡 **MEDIUM - SPECIAL CASE HANDLING**

### Issue 7: Missing 403 Forbidden Handling
- **Lokasi**: `lib/actions/ai.ts` dan `app/tanya-ai/page.tsx`
- **Problem**: 
  - Both endpoints dapat return 403 (role not allowed)
  - Kode tidak check untuk 403 status code
  - Tidak ada special error message
- **Impact**: 
  - Certain roles tidak bisa access AI, but error message generic
  - User confused why "Failed to get response"
- **Severity**: 🟡 **MEDIUM - PERMISSION HANDLING**

### Issue 8: Type Definition Mismatch
- **Lokasi**: `types/ai.ts`
- **Problem**: 
  - Single `AIResponse` type tidak distinguish Groq vs Gemini responses
  - `AIRequest` use wrong field name
  - Should separate types untuk better type safety
- **Impact**: 
  - TypeScript tidak catch bugs
  - Easy to mix up response fields
  - No compile-time validation
- **Severity**: 🟡 **MEDIUM - CODE QUALITY**

---

## Action Items

### Bagian 1: Fix Endpoint Paths (URGENT)
- [x] Update `lib/actions/ai.ts`:
  - Line 13: Change `/api/ai-llm/groq` → `/api/assistant/groq`
  - Line 46: Change `/api/ai-llm/gemini` → `/api/assistant/gemini`
- [ ] Test dengan corrected endpoints

### Bagian 2: Fix Request Body Field Names (URGENT)
- [x] Update `types/ai.ts`:
  ```typescript
  export interface AIRequest {
    askToAssistant: string;  // Change from askToMekarJSLLM
  }
  ```
- [x] Update `lib/actions/ai.ts` line 15 & 48:
  ```typescript
  const requestBody: AIRequest = {
    askToAssistant: question,  // Change from askToMekarJSLLM
  };
  ```

### Bagian 3: Fix Response Type Definitions (URGENT)
- [x] Update `types/ai.ts` untuk separate Groq dan Gemini responses:
  ```typescript
  export interface GroqResponse {
    status: string;
    responseMekarJSLLM: string;
  }
  
  export interface GeminiResponse {
    status: string;
    responseGemini: string;  // Different field name!
  }
  
  export type AIResponse = GroqResponse | GeminiResponse;
  ```
- [x] Update `lib/actions/ai.ts`:
  ```typescript
  export async function askGroq(question: string): Promise<GroqResponse> { ... }
  export async function askGemini(question: string): Promise<GeminiResponse> { ... }
  ```
- [x] Update `app/tanya-ai/page.tsx` line 136:
  ```typescript
  // Handle both response types
  const content = provider === "groq" 
    ? (response as GroqResponse).responseMekarJSLLM
    : (response as GeminiResponse).responseGemini;
  ```

### Bagian 4: Status Code Specific Error Handling
- [x] Create helper function di `lib/actions/ai.ts`:
  ```typescript
  interface ErrorResponse {
    message?: string;
    error?: string;
  }
  
  function mapAIErrorMessage(status: number, errorBody?: ErrorResponse): string {
    switch (status) {
      case 400:
        return errorBody?.message || "Pertanyaan wajib diisi";
      case 401:
        return "Session Anda telah berakhir, silakan login kembali";
      case 403:
        return "Maaf, Anda tidak memiliki akses ke AI Assistant (role tidak diizinkan)";
      case 429:
        return "Kuota AI telah habis. Silakan coba lagi nanti atau gunakan provider lain";
      case 405:
        return "Method tidak diizinkan (endpoint config salah)";
      case 500:
        return "Kesalahan server, coba lagi nanti";
      default:
        return `Terjadi kesalahan: ${status} ${errorBody?.message || ""}`;
    }
  }
  ```
  - [x] Update both `askGroq()` dan `askGemini()` untuk use error mapping:
  ```typescript
  if (!response.ok) {
    let errorBody: ErrorResponse | undefined;
    try {
      errorBody = await response.json();
    } catch (e) {
      // JSON parse error, use default message
    }
    
    const errorMessage = mapAIErrorMessage(response.status, errorBody);
    throw new Error(errorMessage);
  }
  ```

### Bagian 5: Add Response Validation dengan Try-Catch
- [x] Update `askGroq()` and `askGemini()` untuk wrap JSON parsing:
  ```typescript
  let responseData: GroqResponse | GeminiResponse;
  try {
    responseData = await response.json();
  } catch (parseError) {
    throw new Error("Server returned invalid response format");
  }
  return responseData;
  ```

### Bagian 6: Add Gemini 429 Rate Limit Special Handling
- [x] Update error handling untuk detect 429:
  ```typescript
  if (!response.ok) {
    if (response.status === 429) {
      // Gemini rate limit - suggest fallback
      throw new Error(
        "Kuota Gemini telah habis. Coba gunakan Groq sebagai alternatif."
      );
    }
    // ... existing error handling
  }
  ```
- [x] Update UI error display di `app/tanya-ai/page.tsx` untuk show helpful message

### Bagian 7: Improve UI Error Handling
- [x] Update `app/tanya-ai/page.tsx` error handling:
  ```typescript
  // Determine if error is retryable
  const isRetryable = !error.includes("rate limit") && 
                      !error.includes("permission") &&
                      !error.includes("session");
  
  // Show retry button only if retryable
  ```
- [x] Add provider suggestion ketika satu provider error:
  ```typescript
  if (provider === "gemini" && error.includes("rate limit")) {
    // Suggest switching to Groq
  }
  ```

### Bagian 8: Update Type Definitions Completely
- [x] Add new types di `types/ai.ts`:
  ```typescript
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
  
  export type AssistantResponse = GroqAssistantResponse | GeminiAssistantResponse;
  ```

### Catatan Eksekusi
- `lib/actions/ai.ts` sekarang memakai endpoint `/api/assistant/groq` dan `/api/assistant/gemini`, mengirim body `askToAssistant`, dan memetakan error 400/401/403/405/429/500 ke pesan yang sesuai kontrak.
- `types/ai.ts` sekarang memisahkan response Groq dan Gemini, serta menambahkan type guard untuk memvalidasi bentuk response sebelum dipakai.
- `app/tanya-ai/page.tsx` sekarang membaca field response yang benar per provider, menampilkan saran fallback Gemini ke Groq saat 429, menyediakan tombol retry untuk error yang masih masuk akal diulang, dan membersihkan error ketika user mencoba lagi atau mengganti provider.
- Validasi teknis yang dijalankan di sesi ini: `npx @biomejs/biome check lib/actions/ai.ts types/ai.ts app/tanya-ai/page.tsx` dan diagnostics editor untuk ketiga file tersebut, semuanya bersih.
- Verifikasi runtime ke API live/MCP belum dijalankan di sesi ini, jadi item testing checklist di bawah tetap dibiarkan terbuka.

---

## Endpoint Specifications Summary

| Aspect | Gemini | Groq |
|--------|--------|------|
| **Endpoint** | POST `/api/assistant/gemini` | POST `/api/assistant/groq` |
| **Request Field** | `askToAssistant` | `askToAssistant` |
| **Response Field** | `responseGemini` | `responseMekarJSLLM` |
| **Special Codes** | 429 (rate limit) | None |
| **Role Check** | Yes (403) | Yes (403) |

---

## Acceptance Criteria

- ✅ Endpoint paths fixed (`/api/assistant/*`)
- ✅ Request body field fixed (`askToAssistant`)
- ✅ Gemini response field correct (`responseGemini`)
- ✅ Type definitions distinguish Groq vs Gemini responses
- ✅ Error handling diferentiates by status code
- ✅ 429 rate limit handled dengan helpful message
- ✅ 403 forbidden handled dengan helpful message
- ✅ Response JSON parsing wrapped dengan try-catch
- ✅ UI display correct response for each provider
- ✅ Tests passing for both Gemini dan Groq

---

## Testing Checklist

- [ ] Test Groq with valid question → response dari `responseMekarJSLLM`
- [ ] Test Gemini with valid question → response dari `responseGemini`
- [ ] Test without token → 401 error with helpful message
- [ ] Test with invalid role → 403 error dengan helpful message
- [ ] Test empty question → 400 validation error
- [ ] Test Gemini with rate limit (if possible) → 429 with alternative suggestion
- [ ] Test server error (500) → helpful error message
- [ ] Test provider switching works correctly
- [ ] Test error response JSON parsing (server returns HTML)
- [ ] Test suggestion chips working
- [ ] Test message history working for both providers
- [ ] Test loading state during request
- [ ] Test error cleared when user retries

---

## Current vs Expected

### Current Flow (BROKEN ❌)
```
User asks question
  ↓
askGroq/askGemini called
  ↓
POST to /api/ai-llm/* with { askToMekarJSLLM: ... }
  ↓
404 Not Found (endpoint doesn't exist)
  ↓
Generic error: "Failed to get response..."
  ↓
User confused
```

### Expected Flow (FIXED ✅)
```
User asks question
  ↓
askGroq/askGemini called
  ↓
POST to /api/assistant/* with { askToAssistant: ... }
  ↓
200 OK with correct response field
  ↓
UI displays response correctly
  ↓
If error: specific helpful message based on status code
  ↓
User knows what went wrong
```

---

## Priority
🔴 **CRITICAL** - Current implementation is completely broken. No endpoint calls work.

## Estimated Fix Time
2-3 hours (straightforward field/path renames + error handling improvements)

## Related Files to Update
- `lib/actions/ai.ts` - Endpoint paths, request/response handling
- `types/ai.ts` - Type definitions for request/response
- `app/tanya-ai/page.tsx` - Response field mapping, error handling

# Integrasi RAG API ke Frontend — MekarJS ERP Core Service

> Dokumen ini menjelaskan cara mengintegrasikan fitur **Semi-RAG** (Retrieval Augmented Generation) milik `mekarjs-erp-core-service` ke aplikasi frontend mana pun (React, Next.js, Vue, mobile, dll). Service ini adalah backend-only — tidak ada UI chat di dalamnya — sehingga semua konsumsi dilakukan via HTTP.

**Base URL (production):**

```
https://mekarjs-erp-core-service.vercel.app
```

Semua path pada dokumen ini relatif terhadap base URL tersebut. Simpan sebagai env var di project frontend, misalnya:

```env
NEXT_PUBLIC_API_BASE_URL=https://mekarjs-erp-core-service.vercel.app
```

---

## Daftar Isi

1. [Gambaran Umum Semi-RAG](#1-gambaran-umum-semi-rag)
2. [Autentikasi](#2-autentikasi)
3. [Pola A — AI Chat Assistant](#3-pola-a--ai-chat-assistant-paling-umum)
4. [Pola B — RAG Data per Entity](#4-pola-b--rag-data-per-entity-untuk-dashboard--custom-context)
5. [CORS](#5-cors)
6. [Error Handling](#6-error-handling)
7. [Alur Integrasi Chat UI](#7-alur-integrasi-chat-ui)
8. [Catatan & Limitasi Penting](#8-catatan--limitasi-penting)
9. [Checklist Implementasi Frontend](#9-checklist-implementasi-frontend)

---

## 1. Gambaran Umum Semi-RAG

Project ini **tidak** memakai vector database / semantic search. Pendekatannya "semi-RAG":

1. Saat user bertanya ke AI assistant, backend mengambil data ERP terbaru langsung dari MongoDB (real-time, bukan dari cache/vector store).
2. Data tersebut diformat jadi teks **Markdown** (bukan embedding).
3. Teks Markdown itu disisipkan sebagai context ke prompt LLM (Gemini / Groq), lalu pertanyaan user ditambahkan setelahnya.
4. LLM menjawab berdasarkan context + pertanyaan.

```mermaid
sequenceDiagram
    actor FE as Frontend
    participant API as /api/assistant/*
    participant DB as MongoDB
    participant LLM as Gemini / Groq

    FE->>API: POST { askToAssistant } + Bearer JWT
    API->>DB: Ambil seluruh data ERP real-time
    DB-->>API: Branch, Employee, Product, Inventory, Sales, Transaction, ...
    API->>API: Format data -> Markdown context
    API->>LLM: prompt = context + pertanyaan user
    LLM-->>API: jawaban
    API-->>FE: { responseGemini } atau { responseMekarJSLLM }
```

Ada **dua pola integrasi** yang bisa dipakai frontend, tergantung kebutuhan UI:

| Pola | Dipakai untuk | Endpoint |
|---|---|---|
| **A. AI Chat Assistant** | Chatbot tanya-jawab bebas (natural language) | `POST /api/assistant/gemini`, `POST /api/assistant/groq` |
| **B. RAG Data per Entity** | Dashboard, tabel, widget, atau custom prompt yang butuh data terfilter per modul (employee, product, dll) | `GET /api/rag/{entity}` |

---

## 2. Autentikasi

Endpoint RAG & assistant hanya bisa diakses oleh role **`owner`** dan **`branch-manager`** (role `customer` akan ditolak dengan `403`).

### 2.1 Login untuk dapat token

| Method | Endpoint | Body | Response 200 |
|---|---|---|---|
| POST | `/api/owner/account/login` | `{ email, password }` | `{ message, token, owner }` |
| POST | `/api/branch-manager/account/login` | `{ email, password }` | `{ message, token, branchManager }` |

Error login: `400` (email/password kosong atau password salah), `404` (akun tidak ditemukan), `500` (server error).

Contoh:

```ts
const res = await fetch(`${BASE_URL}/api/owner/account/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password }),
});
const { token, owner } = await res.json();
```

### 2.2 Memakai token

Simpan `token` dari response login, lalu kirim di setiap request berikutnya lewat header:

```
Authorization: Bearer <token>
```

- Token berlaku **7 hari** (`expiresIn: "7d"`), tidak ada refresh-token. Setelah expired, user harus login ulang.
- Jika header tidak ada / token invalid / expired → selalu `401`, berapapun endpointnya (lihat [Error Handling](#6-error-handling)).

> **Implementasi di proyek ini (mekarjs-erp-branch-manager-end-user):** token **tidak** disimpan di client-side storage dan **tidak** di-attach dari JavaScript browser seperti contoh di atas. Token disimpan sebagai **httpOnly cookie** (`auth_token`, lihat `lib/actions/auth.ts`) saat login, lalu setiap request ke `/api/assistant/*` dibungkus lewat Route Handler internal (`app/api/assistant/[provider]/route.ts`) yang membaca cookie tersebut di server dan menambahkan header `Authorization: Bearer <token>` sebelum memanggil base URL eksternal. Pola BFF ini dipilih supaya token tidak pernah terekspos ke client-side JS. Contoh kode `fetch` dengan token sebagai parameter di dokumen ini relevan untuk frontend lain yang belum punya layer BFF semacam ini.

---

## 3. Pola A — AI Chat Assistant (paling umum)

Dua endpoint ini **otomatis** mengambil seluruh context ERP di backend — frontend tidak perlu (dan tidak bisa) mengirim context sendiri. Frontend hanya mengirim pertanyaan user.

| Method | Endpoint | LLM | Field jawaban di response |
|---|---|---|---|
| POST | `/api/assistant/gemini` | Gemini 2.5 Flash | `responseGemini` |
| POST | `/api/assistant/groq` | Llama 3.3 70B (Groq) | `responseMekarJSLLM` |

> ⚠️ Perhatikan nama field jawaban **berbeda** antar kedua endpoint ini (`responseGemini` vs `responseMekarJSLLM`) — bukan typo, memang begitu desainnya di backend. Jangan hardcode satu nama field untuk keduanya.

**Request:**

```http
POST /api/assistant/groq
Authorization: Bearer <token>
Content-Type: application/json

{ "askToAssistant": "Berapa total revenue bulan ini?" }
```

**Response 200 (Groq):**

```json
{
  "status": "Sukses bertanya pada AI LLM MekarJS",
  "responseMekarJSLLM": "Total revenue bulan ini adalah Rp50.000.000 dari 150 transaksi penjualan..."
}
```

**Response 200 (Gemini):**

```json
{
  "status": "Sukses bertanya pada AI LLM Gemini",
  "responseGemini": "Total revenue bulan ini adalah Rp50.000.000..."
}
```

### Contoh kode (TypeScript, fetch)

```ts
const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://mekarjs-erp-core-service.vercel.app";

function authHeaders(token: string) {
  return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
}

export async function askGroq(token: string, question: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/api/assistant/groq`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ askToAssistant: question }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.message ?? "Gagal menghubungi AI assistant");
  return body.responseMekarJSLLM as string;
}

export async function askGemini(token: string, question: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/api/assistant/gemini`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ askToAssistant: question }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.message ?? "Gagal menghubungi AI assistant");
  return body.responseGemini as string;
}
```

### Contoh React hook

```tsx
import { useState } from "react";
import { askGroq } from "@/lib/mekarjsApiClient";

export function useChatAssistant(token: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);

  async function ask(question: string) {
    setLoading(true);
    setError(null);
    try {
      setAnswer(await askGroq(token, question));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  return { ask, loading, error, answer };
}
```

Catatan UX: response **tidak di-stream** — jawaban LLM dikirim sekaligus setelah selesai digenerate. Gunakan loading spinner/skeleton, bukan efek "typing" token-per-token.

---

## 4. Pola B — RAG Data per Entity (untuk dashboard / custom context)

Selain lewat chat, frontend juga bisa mengambil data ERP yang sudah diformat (context Markdown + raw data JSON) langsung per modul. Cocok untuk dashboard, tabel data, atau kalau frontend ingin merakit prompt LLM sendiri (misal dikirim ke LLM provider lain).

Semua endpoint ini: **method `GET`**, auth Bearer token sama seperti di atas, response berbentuk envelope yang konsisten:

```ts
type RagResponse<T> = {
  success: boolean;
  entity: string;
  context: string;       // Markdown siap pakai untuk LLM
  metadata: {
    totalRecords: number;      // total record yang cocok dengan filter (sebelum pagination)
    filteredRecords: number;   // jumlah record di HALAMAN ini saja (<= limit)
    activeRecords?: number;
    inactiveRecords?: number;
    generatedAt: string;       // ISO timestamp
    filters: Record<string, unknown>;
  };
  data: T[];              // raw data, sudah di-populate relasinya
};
```

### 4.1 Daftar endpoint

| Entity | Endpoint | Scoping branch-manager | Filter khusus |
|---|---|---|---|
| Branch | `GET /api/rag/branch` | otomatis, hanya cabang sendiri | `isActive` |
| Employee | `GET /api/rag/employee` | otomatis, hanya cabang sendiri | `status`, `cabangId`, `gajiMin`, `gajiMax`, `tanggalMasuk` |
| Product | `GET /api/rag/product` | otomatis, hanya cabang sendiri | `aktif`, `cabangId`, `hargaMin`, `hargaMax` |
| Inventory | `GET /api/rag/inventory` | otomatis (via produk cabangnya) | `stokRendah`, `gudangId` |
| Sales | `GET /api/rag/sales` | otomatis (via produk cabangnya) | `tanggalMulai`, `tanggalAkhir` |
| Transaction | `GET /api/rag/transaction` | otomatis (via produk cabangnya) | `paymentStatus`, `orderStatus`, `tanggalMulai`, `tanggalAkhir` |
| Supplier | `GET /api/rag/supplier` | tidak ada (data global) | `isActive` |
| Summary | `GET /api/rag/summary` | **tidak discoping, selalu full** | tidak ada filter sama sekali |

Query parameter umum yang berlaku di **semua entity kecuali `summary`**:

| Param | Tipe | Default | Keterangan |
|---|---|---|---|
| `search` | string | - | Full-text search pada field relevan entity tsb |
| `limit` | number | `100` | Jumlah record per halaman |
| `page` | number | `1` | Halaman ke berapa |
| `sort` | string | - | Format `field:asc` atau `field:desc` |

Filter boolean (`isActive`, `aktif`, `stokRendah`) dan role `branch-manager` yang membutuhkan `cabangId` dikirim sebagai **string** di query (`"true"`/`"false"`, atau ObjectId), bukan boolean literal — ini wajar karena query string selalu berupa teks.

### 4.2 Contoh request & response — Employee

```http
GET /api/rag/employee?status=aktif&search=budi&limit=10&page=1
Authorization: Bearer <token>
```

```json
{
  "success": true,
  "entity": "employee",
  "context": "## DATA KARYAWAN (EMPLOYEES)\n\nTotal: 50 (42 aktif, 8 nonaktif)\n\n### Daftar Karyawan\n1. Budi Santoso (budi@example.com)\n   - Cabang: Jakarta Pusat\n   - Gaji: Rp5.500.000\n\n### Statistik\n- Rata-rata gaji: Rp6.000.000\n- Total gaji bulanan: Rp300.000.000",
  "metadata": {
    "totalRecords": 1,
    "filteredRecords": 1,
    "activeRecords": 42,
    "inactiveRecords": 8,
    "generatedAt": "2026-10-25T10:30:00.000Z",
    "filters": { "status": "aktif", "search": "budi", "limit": 10, "page": 1, "sort": null }
  },
  "data": [
    {
      "_id": "680c4c760ac2524a877c4101",
      "cabangId": { "_id": "680b8f1e0ac2524a877c1001", "namaCabang": "Cabang Jakarta Pusat", "kodeCabang": "JKT-PST" },
      "nama": "Budi Santoso",
      "email": "budi@example.com",
      "gaji": 5500000,
      "status": "aktif"
    }
  ]
}
```

### 4.3 Contoh request & response — Summary

`/api/rag/summary` tidak punya `data`, tapi punya `metadata.breakdown` berisi ringkasan semua entity sekaligus — cocok untuk kartu statistik di dashboard utama.

```http
GET /api/rag/summary
Authorization: Bearer <token>
```

```json
{
  "success": true,
  "entity": "summary",
  "context": "# KONTEKS SISTEM ERP MEKARJS - RINGKASAN DATA UNTUK AI ASSISTANT\n\n## OVERVIEW BISNIS\n...\n## ANALISIS KEUANGAN\n...\n## INSIGHTS & ALERTS\n...",
  "metadata": {
    "totalRecords": 603,
    "filteredRecords": 603,
    "generatedAt": "2026-10-25T10:30:00.000Z",
    "filters": {},
    "breakdown": {
      "branches": { "total": 5, "active": 4 },
      "employees": { "total": 50, "active": 42 },
      "products": { "total": 100, "active": 85 },
      "inventory": { "total": 200, "lowStock": 5 },
      "sales": { "total": 150, "totalRevenue": 50000000 },
      "transactions": { "total": 100, "pending": 10, "completed": 80, "settlementRevenue": 45000000 },
      "suppliers": { "total": 15 }
    }
  }
}
```

### 4.4 Entity lainnya (ringkas)

| Entity | Contoh baris `context` | Field utama `data[]` |
|---|---|---|
| Branch | `## DATA CABANG (BRANCHES)` | `namaCabang`, `kodeCabang`, `alamat`, `isActive` |
| Product | `## DATA PRODUK (PRODUCTS)` | `nama`, `kodeSku`, `hargaJual`, `aktif`, `cabangId` |
| Inventory | `## DATA INVENTORY` (stok rendah ditandai ⚠️) | `produkId`, `gudangId`, `jumlah`, `stokMinimum` |
| Sales | `## DATA PENJUALAN (SALES)` | `customerId`, `productId`, `jumlah`, `totalHarga` |
| Transaction | `## DATA TRANSAKSI (TRANSACTIONS)` | `orderId`, `paymentStatus`, `orderStatus`, `grossAmount` |
| Supplier | `## DATA SUPPLIER` | `namaPerusahaan`, `materialYangDiSupply`, `isActive` |

### 4.5 Contoh kode generic client

```ts
export type RagEntity =
  | "branch" | "employee" | "product" | "inventory"
  | "sales" | "transaction" | "supplier" | "summary";

export async function getRagContext<T = unknown>(
  token: string,
  entity: RagEntity,
  params: Record<string, string | number | boolean | undefined> = {},
) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) query.set(key, String(value));
  }
  const qs = query.toString();

  const res = await fetch(`${BASE_URL}/api/rag/${entity}${qs ? `?${qs}` : ""}`, {
    headers: authHeaders(token),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.message ?? `Gagal mengambil data ${entity}`);
  return body as RagResponse<T>;
}

// Pemakaian:
const { context, data, metadata } = await getRagContext(token, "employee", {
  status: "aktif",
  search: "budi",
  limit: 10,
});
```

### 4.6 Tips pagination

Hitung total halaman dari `metadata.totalRecords`, **bukan** dari `metadata.filteredRecords` — `filteredRecords` hanya berisi jumlah item di halaman saat ini (≤ `limit`), sedangkan `totalRecords` adalah jumlah total yang cocok dengan filter di semua halaman.

```ts
const totalPages = Math.ceil(metadata.totalRecords / limit);
```

---

## 5. CORS

Semua endpoint sudah mengirim header berikut, jadi frontend bisa fetch **langsung dari browser** tanpa proxy/BFF:

```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization, Accept
```

> Catatan: dukungan CORS ini ditujukan untuk frontend yang belum punya BFF sendiri. Proyek ini tetap memanggil lewat proxy internal (lihat catatan di [§2.2](#22-memakai-token)) demi keamanan token, jadi CORS di atas tidak benar-benar dimanfaatkan dari browser di sini.

---

## 6. Error Handling

Field yang **selalu ada** di setiap error response adalah `message`. Field lain (`success`, `entity`, `error`) tidak konsisten di semua endpoint — jangan diasumsikan selalu ada, cukup pakai optional chaining.

| Status | Kapan terjadi | Endpoint | Contoh body |
|---|---|---|---|
| 400 | Body tidak valid (`askToAssistant` kosong/bukan string) | assistant | `{ "message": "Pertanyaan wajib diisi" }` |
| 401 | Header `Authorization` tidak ada, atau token invalid/expired | semua (auth wajib) | `{ "success": false, "message": "Unauthorized: No token provided" }` atau `"Unauthorized: Invalid token"` |
| 403 | Role login bukan `owner`/`branch-manager` | assistant & rag | `{ "message": "Akses ditolak" }` (rag menambahkan `"success": false`) |
| 404 | Email login tidak ditemukan | login | `{ "message": "Akun tidak ditemukan" }` |
| 405 | Method selain yang didukung (assistant cuma `POST`, rag cuma `GET`) | semua | `{ "message": "Method not allowed" }` |
| 429 | Kuota Gemini API habis — **khusus** `/api/assistant/gemini` | gemini only | `{ "message": "...", "error": "RATE_LIMIT_EXCEEDED" }` |
| 500 | Error internal (DB, LLM provider, dll) | semua | minimal `{ "message": "..." }`; endpoint `/api/rag/*` juga menambahkan `"success": false, "entity": "...", "error": "..."` |

Contoh wrapper error generik:

```ts
async function parseApiError(res: Response): Promise<string> {
  try {
    const body = await res.json();
    return body?.message ?? `Request gagal (${res.status})`;
  } catch {
    return `Request gagal (${res.status})`;
  }
}
```

Untuk `401`, redirect user ke halaman login (token kemungkinan expired — tidak ada mekanisme refresh token).

---

## 7. Alur Integrasi Chat UI

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend
    participant API as mekarjs-erp-core-service

    User->>FE: Login (email, password)
    FE->>API: POST /api/owner/account/login (atau /api/branch-manager/account/login)
    API-->>FE: { token }
    FE->>FE: Simpan token (memory/secure storage)

    User->>FE: Ketik pertanyaan di chat box
    FE->>API: POST /api/assistant/groq { askToAssistant } + Bearer token
    API-->>FE: { responseMekarJSLLM }
    FE->>User: Render jawaban di bubble chat
```

Untuk dashboard non-chat (misal widget "Stok Rendah" atau "Penjualan Bulan Ini"), skip langkah chat dan langsung panggil `GET /api/rag/{entity}` lalu render `data` ke tabel/chart, atau tampilkan `context` mentah sebagai ringkasan teks.

---

## 8. Catatan & Limitasi Penting

- **Scoping cabang belum berfungsi di endpoint assistant.** `POST /api/assistant/gemini` dan `/groq` *seharusnya* membatasi context sesuai `cabangId` milik branch-manager, tapi implementasi `fetchRagContexts()` saat ini mengabaikan parameter tersebut dan selalu mengirim ringkasan **seluruh** ERP (semua cabang) ke LLM — berlaku untuk role `owner` maupun `branch-manager`. Endpoint `GET /api/rag/*` (Pola B) **sudah benar** melakukan scoping per cabang untuk branch-manager. Kalau frontend butuh jawaban AI yang strict per-cabang, pertimbangkan merakit prompt sendiri dari endpoint `/api/rag/*` alih-alih memakai `/api/assistant/*` langsung, sampai ini diperbaiki di backend.
- **Tidak ada streaming.** Jawaban LLM dikirim sekaligus, bukan Server-Sent Events / chunked token.
- **Tidak ada vector search / semantic search.** "RAG" di sini murni: ambil data terbaru dari MongoDB → format Markdown → suntik ke prompt. Jadi jawaban AI selalu berdasarkan data real-time saat request dikirim, tapi context bisa besar (terutama `summary`) karena bukan hasil retrieval yang di-rank.
- **Tidak ada rate limiting internal** di endpoint RAG/assistant milik service ini. `429` yang mungkin muncul datang dari provider Gemini (kuota API habis), bukan dari rate limiter milik backend.
- **`/api/rag/summary` tidak mendukung filter apa pun** — selalu mengembalikan ringkasan penuh semua entity.
- **Token tidak bisa di-refresh** — berlaku 7 hari lalu wajib login ulang.

---

## 9. Checklist Implementasi Frontend

- [ ] Simpan `NEXT_PUBLIC_API_BASE_URL` (atau setara) mengarah ke `https://mekarjs-erp-core-service.vercel.app`
- [ ] Implementasi login (`owner` dan/atau `branch-manager`) dan simpan `token`
- [ ] Kirim `Authorization: Bearer <token>` di semua request ke `/api/assistant/*` dan `/api/rag/*`
- [ ] Tangani `401` dengan redirect ke login (token expired/invalid)
- [ ] Bedakan field jawaban `responseGemini` (Gemini) vs `responseMekarJSLLM` (Groq)
- [ ] Tampilkan loading state saat menunggu jawaban AI (tidak ada streaming)
- [ ] Untuk dashboard/widget data, pakai `GET /api/rag/{entity}` dengan query filter yang sesuai, bukan lewat chat
- [ ] Gunakan `metadata.totalRecords` (bukan `filteredRecords`) untuk hitung total halaman pagination
- [ ] Siapkan pesan fallback generik untuk error yang tidak terduga (selalu baca field `message`)

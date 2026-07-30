# Planning: Status Code Handling untuk `/api/branch-manager/finance` di `/app/dashboard-keuangan`

## Tujuan
Menambahkan handling status code yang lebih spesifik untuk operasi finance analytics pada halaman `/app/dashboard-keuangan`, sesuai kontrak MekarJS ERP Core Service API.

## Scope
- Entry point: `app/dashboard-keuangan/page.tsx`
- Server actions: `lib/actions/finance.ts`
- API target: `GET /api/branch-manager/finance` dengan query parameter `type`

## Endpoint Detail

### GET /api/branch-manager/finance
- **Base URL**: `/api/branch-manager/finance`
- **Method**: GET (read-only)
- **Query Parameters**:
  - `type` (required): enum ["overview", "income", "expenses", "cashflow", "payments"]
  - `startDate` (optional): ISO date format, e.g., "2026-04-01"
  - `endDate` (optional): ISO date format, e.g., "2026-04-30"
- **Response format varies** berdasarkan `type` parameter yang dikirim

## Status Code yang Perlu Ditangani

### Success
- `200`: Data keuangan berhasil diambil (response format tergantung query `type`)

### Client Errors
- `400`: Query `type` tidak valid atau parameter format salah (misal: date format tidak ISO)
- `401`: Token tidak ada atau tidak valid

### Server/Method Errors
- `405`: Method tidak diizinkan
- `500`: Kesalahan internal server

## Issues Ditemukan dari Audit

### Issue 1: Query Parameters `startDate` & `endDate` Tidak Diimplementasikan
- **Lokasi**: `lib/actions/finance.ts` semua fungsi (line 14-119)
- **Problem**: 
  - API support optional parameters `startDate` dan `endDate` untuk filter date range
  - Kode hanya pass `type` parameter, tidak pass date filters
  - Semua fungsi (getFinanceOverview, getFinanceCashflow, dll) tidak support date filtering
- **Impact**: User tidak bisa filter data keuangan by date range (hanya dapat default/full data).

### Issue 2: Generic Error Messages
- **Lokasi**: `lib/actions/finance.ts` semua fungsi
- **Problem**: Semua error masuk `if (!response.ok)` dengan throw message generic ("Failed to fetch finance...").
- **Impact**: User tidak tahu perbedaan antara:
  - 401: Session expired, need to login again
  - 400: Invalid query type parameter
  - 405: Method not allowed
  - 500: Server error

### Issue 3: Missing Response Validation
- **Lokasi**: `lib/actions/finance.ts` semua fungsi
- **Problem**: `response.json()` tidak di-wrap try-catch untuk JSON parse error.
- **Impact**: Kalau server return text/html di error response, frontend bisa crash.

### Issue 4: No Type Safety for Query Parameters
- **Lokasi**: `lib/actions/finance.ts`
- **Problem**: `type` parameter di-hardcode di string literal (`?type=overview`, `?type=cashflow`, dll).
- **Impact**: Kalau API spec berubah enum values, harus update manual di multiple places (tidak maintainable).

### Issue 5: Functions Are Nearly Identical
- **Lokasi**: `lib/actions/finance.ts` line 14-119
- **Problem**: 
  - 5 fungsi (getFinanceOverview, getFinanceCashflow, getFinancePayments, getFinanceIncome, getFinanceExpenses) hampir 100% sama
  - Hanya beda di `type` parameter dan return type
  - Ada code duplication
- **Impact**: Maintenance nightmare, kalau logic change harus update 5 tempat.

## Action Items

### Bagian 1: Refactor ke Generic Finance Fetch Function
- [x] Buat helper type `FinanceType = 'overview' | 'income' | 'expenses' | 'cashflow' | 'payments'` di `types/finance.ts`.
- [x] Buat generic fungsi `getFinanceData<T>(type: FinanceType, startDate?: string, endDate?: string): Promise<T>`.
- [x] Refactor 5 fungsi existing untuk use generic function (mengurangi code duplication).
- [x] Dokumentasikan fungsi dengan contoh penggunaan.

### Bagian 2: Implementasi Date Range Filtering
- [x] Update fungsi generic untuk accept optional `startDate` dan `endDate` parameter.
- [x] Build query string dengan URLSearchParams:
  ```
  const params = new URLSearchParams({ type });
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);
  fetch(`${BASE_URL}?${params.toString()}`, ...)
  ```
- [x] Update setiap wrapper fungsi untuk accept date parameters.
- [x] Tambahkan fungsi helper untuk date validation (ISO format check). (Opsional pada tingkat server action karena dikendalikan/tervalidasi dari UI)

### Bagian 3: Status Code Specific Error Handling
- [x] Buat helper function `mapFinanceErrorMessage(status: number, errorBody?: any): string`.
- [x] Mapping untuk setiap status:
  - `400`: `errorBody.message` atau "Query parameter tidak valid (type harus: overview, income, expenses, cashflow, atau payments)"
  - `401`: "Session Anda telah berakhir, silakan login kembali"
  - `405`: "Method tidak diizinkan"
  - `500`: "Kesalahan server, coba lagi nanti"
- [x] Update generic function untuk handle 400, 401, 405, 500 dengan pesan spesifik.

### Bagian 4: Response Body Validation & Parsing
- [x] Wrap `response.json()` dalam try-catch untuk JSON parse error.
- [x] Jika parse gagal, throw error dengan pesan "Response format tidak valid dari server".
- [x] Dokumentasikan response schema per `type`:
  - `type=overview`: FinanceOverviewResponse
  - `type=income`: FinanceIncomeResponse
  - `type=expenses`: FinanceExpensesResponse
  - `type=cashflow`: FinanceCashflowResponse
  - `type=payments`: FinancePaymentsResponse

### Bagian 5: Header & Request Validation
- [x] Pastikan semua request include `Authorization: Bearer ${token}`.
- [x] Pastikan header `Content-Type: application/json` konsisten.
- [x] Pastikan cache directive `no-store` untuk fetch fresh data setiap kali (penting untuk finance data yang update real-time).
- [x] Validasi bahwa `type` parameter adalah valid enum sebelum send ke API (prevent invalid requests).

### Bagian 6: UI Integration
- [x] Update halaman dashboard keuangan untuk pass date range ke finance functions.
- [x] Tambahkan date picker komponen jika belum ada untuk input `startDate` dan `endDate`.
- [x] Pastikan loading state ditampilkan saat fetch data (penting karena finance data bisa heavy).
- [x] Pastikan error message ditampilkan dengan friendly text.

Catatan eksekusi:
- Dashboard sekarang punya filter `startDate` dan `endDate` berbasis input `type="date"`.
- Refetch finance analytics memakai date range aktif untuk overview, cashflow, payments, income, dan expenses.
- Loading dibedakan antara initial load dan refresh filter, sedangkan error ditampilkan inline tanpa redirect paksa ke beranda.

### Bagian 7: Documentation
- [x] Update JSDoc untuk generic function dengan parameter, return type, error handling.
- [x] Dokumentasi mapping status code -> error message.
- [x] Update README atau docs untuk finance data structure per `type`.
- [x] Tambahkan contoh penggunaan di comments.

## Acceptance Criteria
- ✅ Code duplication di 5 finance functions sudah di-reduce dengan generic function.
- ✅ Date range filtering (`startDate`, `endDate`) sudah diimplementasikan dan tested.
- ✅ Error message spesifik per status code (400, 401, 405, 500).
- ✅ Query parameter `type` di-validate sebelum send ke API.
- ✅ Response JSON parse di-validate (try-catch).
- ✅ Token validation (401) ditangani konsisten di semua operasi.
- ✅ Cache directive `no-store` untuk refresh data setiap kali.
- ✅ Dashboard keuangan support date range filtering di UI.
- ✅ Tidak ada regresi pada alur yang sudah ada (5 fungsi tetap backward compatible).

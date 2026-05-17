# Planning: Inventory Forecast API Integration untuk `/api/branch-manager/inventory-forecast` di `/app/catat-permintaan-material`

## Tujuan
Audit dan perbaikan implementasi inventory forecast operations pada halaman `/app/catat-permintaan-material`, sesuai kontrak MekarJS ERP Core Service API.

## Scope
- Entry point: `app/catat-permintaan-material/page.tsx`
- Server actions: `lib/actions/forecast.ts`
- API target: `GET/POST /api/branch-manager/inventory-forecast` dan `DELETE /api/branch-manager/inventory-forecast/{id}`

## Endpoint Detail

### GET /api/branch-manager/inventory-forecast
- **Method**: GET
- **Parameters**: None (tidak mendukung filter atau pagination)
- **Response**: Array of forecast objects dengan product dan warehouse data di-populate
- **Status Codes**: 200, 401, 405, 500

### POST /api/branch-manager/inventory-forecast
- **Method**: POST
- **Required Fields**: 
  - `produkId` (string, MongoDB _id)
  - `gudangId` (string, MongoDB _id)
  - `stokSaatIni` (number)
  - `permintaanDiprediksi` (number)
- **Optional Fields**:
  - `tanggalPrediksi` (ISO datetime, default: current date)
  - `periode` (string, default: 'bulanan')
- **Response**: Created forecast object
- **Status Codes**: 201, 400, 401, 405

### DELETE /api/branch-manager/inventory-forecast/{id}
- **Method**: DELETE
- **Parameters**: `id` (path parameter, MongoDB _id)
- **Response**: Success message
- **Status Codes**: 200, 400, 401, 404, 405

## Issues Ditemukan dari Audit

### Issue 1: CRITICAL - Implementasi PUT Not in API Spec
- **Lokasi**: `lib/actions/forecast.ts` line 63-92 (fungsi `updateInventoryForecast`)
- **Problem**: 
  - Fungsi `updateInventoryForecast()` implement PUT method ke `/api/branch-manager/inventory-forecast/{id}`
  - API spec HANYA support: GET list, POST create, DELETE (tidak ada PUT/PATCH)
  - Fungsi ini tidak akan pernah berhasil call API (endpoint tidak exist)
- **Impact**: Update functionality akan always fail dengan 405 Method Not Allowed.
- **Root Cause**: Possible out-of-sync development atau API spec perubahan belum di-sync ke code.

### Issue 2: MISSING - Fungsi DELETE Tidak Diimplementasikan
- **Lokasi**: `lib/actions/forecast.ts`
- **Problem**: 
  - API spec support DELETE `/api/branch-manager/inventory-forecast/{id}`
  - Tidak ada fungsi `deleteInventoryForecast()` di file
  - DELETE operation tidak ada di UI form
- **Impact**: User tidak bisa delete forecast data dari UI.

### Issue 3: MISSING - Fungsi GET by ID Tidak Sesuai Spec
- **Lokasi**: `lib/actions/forecast.ts` line 48-62 (fungsi `getInventoryForecastById`)
- **Problem**: 
  - Fungsi `getInventoryForecastById()` exist dan fetch dari `/api/branch-manager/inventory-forecast/{id}`
  - Audit awal menganggap GET by ID tidak terdokumentasi
  - Verifikasi ulang OpenAPI terbaru menunjukkan endpoint GET by ID memang tersedia
- **Impact**: Fungsi mungkin tidak akan pernah dipanggil atau akan fail.

### Issue 4: Generic Error Messages
- **Lokasi**: `lib/actions/forecast.ts` semua fungsi
- **Problem**: Semua error masuk `if (!response.ok)` dengan throw message generic.
- **Impact**: User tidak tahu perbedaan antara:
  - 401: Session expired
  - 400: Validasi field gagal
  - 405: Endpoint tidak exist
  - 500: Server error

### Issue 5: Missing Response Validation
- **Lokasi**: `lib/actions/forecast.ts` line 16-27 (getInventoryForecasts)
- **Problem**: `response.json()` tidak di-wrap try-catch untuk JSON parse error.
- **Impact**: Kalau server return text/html di error response, frontend bisa crash.

### Issue 6: POST Status Code 201 Not Explicitly Checked
- **Lokasi**: `lib/actions/forecast.ts` line 28-45 (createInventoryForecast)
- **Problem**: 
  - Spec mendefinisikan POST return 201 Created
  - Kode check `if (!response.ok)` yang accept 2xx responses generically
  - Tidak ada validation kalau response status bukan 201 (bisa 200 dan menjadi issue)
- **Impact**: Possible silent failure kalau API return 200 instead of 201.

## Action Items

### Bagian 1: Fix Missing DELETE Function
- [x] Buat fungsi `deleteInventoryForecast(id: string)` di `lib/actions/forecast.ts`
  ```typescript
  export async function deleteInventoryForecast(id: string) {
      const token = await getAuthToken();
      if (!token) throw new Error("Unauthorized");
      
      const response = await fetch(
          `${API_BASE_URL}/api/branch-manager/inventory-forecast/${id}`,
          {
              method: "DELETE",
              headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
              },
          }
      );
      
      if (!response.ok) {
          // handle errors
      }
      return response.json();
  }
  ```
- [x] Update UI form di `app/catat-permintaan-material/[id]/` untuk add delete button.

### Bagian 2: Remove PUT Function (Not in Spec)
- [x] Delete fungsi `updateInventoryForecast()` dari `lib/actions/forecast.ts` (line 63-92).
- [x] Update types di `types/forecast.ts` untuk remove PUT-related types jika ada.
- [x] Verify UI tidak ada update form yang call fungsi PUT.

Catatan eksekusi Bagian 2:
- Tidak ditemukan type khusus untuk PUT/update di `types/forecast.ts`, sehingga tidak ada type legacy yang perlu dihapus.
- Sebagai sinkronisasi surface API aktif, ditambahkan `InventoryForecastDeleteResponse` untuk response DELETE.
- Route `app/catat-permintaan-material/[id]/update/page.tsx` dihapus dan seluruh link UI ke update flow dicabut.

### Bagian 3: Clarify GET by ID Endpoint
- [x] Check MekarJS ERP API documentation apakah GET `/api/branch-manager/inventory-forecast/{id}` documented atau tidak.
- [x] Verifikasi ulang OpenAPI mengonfirmasi `GET /api/branch-manager/inventory-forecast/{id}` memang tersedia.
- [x] `getInventoryForecastById()` dipertahankan karena endpoint detail by ID valid.
- [x] Branch removal tidak berlaku; detail page tetap memakai GET by ID, yang dihapus hanya update flow PUT yang unsupported.

### Bagian 4: Status Code Specific Error Handling
- [x] Buat helper function `mapForecastErrorMessage(status: number, errorBody?: any): string`
- [x] Mapping untuk setiap status:
  - `400`: `errorBody.message` atau "Data forecast tidak valid (pastikan produkId dan gudangId ada)"
  - `401`: "Session Anda telah berakhir, silakan login kembali"
  - `404`: "Forecast tidak ditemukan"
  - `405`: "Method tidak diizinkan (endpoint config salah)"
  - `500`: "Kesalahan server, coba lagi nanti"
- [x] Update semua fungsi untuk use helper function di error handling.

### Bagian 5: Add Response Validation dengan Try-Catch
- [x] Wrap semua `response.json()` calls dengan try-catch:
  ```typescript
  let responseData;
  try {
      responseData = await response.json();
  } catch (parseError) {
      throw new Error("Invalid response format from server");
  }
  ```
- [x] Apply ke semua 4 fungsi (GET list, POST create, GET by ID, DELETE).

### Bagian 6: Add Explicit 201 Status Check untuk POST
- [x] Update `createInventoryForecast()`:
  ```typescript
  if (response.status !== 201) {
      // handle non-201 responses
  }
  ```
- [x] Add warning comment untuk future developers.

## Acceptance Criteria
- ✅ DELETE function implemented dan callable
- ✅ PUT function removed (atau marked as deprecated)
- ✅ GET by ID clarified dengan MekarJS API team
- ✅ All error status codes (400, 401, 404, 405, 500) handled dengan pesan spesifik
- ✅ All `response.json()` calls wrapped dengan try-catch
- ✅ POST response explicitly check untuk 201 status code
- ✅ UI form updated untuk reflect yang bisa dan tidak bisa di-do (no update, only create/delete)
- ✅ Test create, read list, delete operations dengan mock/actual API

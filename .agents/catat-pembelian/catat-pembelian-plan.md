# Planning: Status Code Handling untuk `/api/branch-manager/purchase` di `/app/catat-pembelian`

## Tujuan
Menambahkan handling status code yang lebih spesifik untuk operasi purchase (GET list, GET detail, POST create, PUT update, DELETE) pada halaman `/app/catat-pembelian`, sesuai kontrak MekarJS ERP Core Service API.

## Scope
- Entry point: `app/catat-pembelian/page.tsx`
- Detail page: `app/catat-pembelian/[id]/detail/page.tsx`
- Create page: `app/catat-pembelian/create/page.tsx`
- Update page: `app/catat-pembelian/[id]/update/page.tsx`
- Server actions: `lib/actions/purchase.ts`
- API target: `POST/GET/PUT/DELETE /api/branch-manager/purchase*`

## Status Code yang Perlu Ditangani

### GET /api/branch-manager/purchase (List)
- `200`: Daftar purchase berhasil diambil
- `401`: Token tidak ada atau tidak valid
- `405`: Method tidak diizinkan
- `500`: Kesalahan internal server

### GET /api/branch-manager/purchase/{id} (Detail)
- `200`: Detail purchase berhasil diambil
- `400`: ID tidak valid atau request tidak dapat diproses
- `401`: Token tidak ada atau tidak valid
- `404`: Purchase tidak ditemukan
- `405`: Method tidak diizinkan

### POST /api/branch-manager/purchase (Create)
- `201`: Purchase berhasil dibuat (BUKAN 200!)
- `400`: Validasi gagal atau data purchase tidak valid
- `401`: Token tidak ada atau tidak valid
- `405`: Method tidak diizinkan
- **Required fields**: `supplierId`, `namaMaterial`, `hargaPerUnit`, `jumlah`
- **Optional field**: `unit`

### PUT /api/branch-manager/purchase/{id} (Update)
- `200`: Data purchase berhasil diperbarui
- `400`: Validasi gagal atau ID tidak valid
- `401`: Token tidak ada atau tidak valid
- `404`: Purchase tidak ditemukan
- `405`: Method tidak diizinkan
- **All fields** optional di update

### DELETE /api/branch-manager/purchase/{id} (Delete)
- `200`: Purchase berhasil dihapus
- `400`: ID tidak valid atau request tidak dapat diproses
- `401`: Token tidak ada atau tidak valid
- `404`: Purchase tidak ditemukan
- `405`: Method tidak diizinkan

## Issues Ditemukan dari Audit

### Issue 1: Missing DELETE Function
- **Lokasi**: `lib/actions/purchase.ts`
- **Problem**: API support DELETE `/api/branch-manager/purchase/{id}`, tapi file tidak ada fungsi `deletePurchase()`.
- **Impact**: User tidak bisa delete purchase dari UI.

### Issue 2: Status 201 untuk Create
- **Lokasi**: `lib/actions/purchase.ts` line 59 (`createPurchase()`)
- **Problem**: API return `201` untuk create, implementasi cek `response.ok` (aman, tapi tidak eksplisit).
- **Impact**: Kecil, karena `response.ok` benar untuk 200-299, tapi perlu dokumentasikan.

### Issue 3: Generic Error Messages
- **Lokasi**: `lib/actions/purchase.ts` semua fungsi
- **Problem**: Semua error masuk `if (!response.ok)` dengan throw message generic.
- **Impact**: User tidak tahu perbedaan antara 401 (token expired), 404 (not found), 400 (validasi error).

### Issue 4: Mismatch Request Body vs API Spec
- **Lokasi**: `lib/actions/purchase.ts` line 67 (request body `createPurchase()`)
- **Problem**: 
  - Kode send: `supplierId`, `namaMaterial`, `unit`, `hargaPerUnit`, `jumlah`
  - API require: `supplierId`, `namaMaterial`, `hargaPerUnit`, `jumlah` (unit optional)
  - Kode include `unit` tapi API tidak require-nya
- **Impact**: Kalau user tidak input unit, kode tetap send ke API (OK), tapi bisa tidak konsisten.

### Issue 5: Missing Response Validation
- **Lokasi**: `lib/actions/purchase.ts` semua fungsi
- **Problem**: `response.json()` tidak di-wrap try-catch untuk JSON parse error.
- **Impact**: Kalau server return text/html di error, frontend bisa crash.

### Issue 6: totalHarga Tidak di-Kalkul Frontend
- **Lokasi**: Kode tidak ada kalkulasi totalHarga
- **Problem**: API auto-kalkul `totalHarga = hargaPerUnit * jumlah` via pre-save hook.
- **Impact**: OK, backend yang handle, tapi dokumentasi kurang jelas di frontend.

## Action Items

### Bagian 1: Implementasi DELETE Function
- [x] Tambahkan fungsi `deletePurchase(id: string)` di `lib/actions/purchase.ts`.
- [x] Gunakan method DELETE ke endpoint `/api/branch-manager/purchase/{id}`.
- [x] Handle status 200 untuk success, 400/401/404/405 untuk error.
- [x] Return response body (API return `{ success: true, message: "Purchase deleted successfully" }`).

### Bagian 2: Status Code Specific Error Handling
- [x] Buat helper function `mapPurchaseErrorMessage(status: number, errorBody?: any): string`.
- [x] Mapping untuk setiap status:
  - `401`: "Session Anda telah berakhir, silakan login kembali"
  - `404`: "Purchase tidak ditemukan"
  - `400`: `errorBody.message` atau "Data tidak valid"
  - `405`: "Method tidak diizinkan"
  - `500`: "Kesalahan server, coba lagi nanti"
- [x] Update `getPurchases()` untuk handle 401, 405, 500 dengan pesan spesifik.
- [x] Update `getPurchaseById()` untuk handle 400, 401, 404, 405.
- [x] Update `createPurchase()` untuk explicit cek 201 atau handle 400, 401, 405.
- [x] Update `updatePurchase()` untuk explicit cek 200 dan handle 400, 401, 404, 405.
- [x] Update `deletePurchase()` untuk explicit cek 200 dan handle 400, 401, 404, 405.

### Bagian 3: Response Body Validation & Parsing
- [x] Wrap semua `response.json()` dalam try-catch untuk JSON parse error.
- [x] Jika parse gagal, throw error dengan pesan "Response format tidak valid dari server".
- [x] Dokumentasi bahwa `totalHarga` auto-calculated oleh backend, jangan kirim dari frontend.

### Bagian 4: Request Body Validation
- [x] Validasi tipe data sebelum send:
  - `supplierId` string (ID supplier valid)
  - `namaMaterial` string (tidak kosong)
  - `hargaPerUnit` number (> 0)
  - `jumlah` number (> 0)
  - `unit` string (optional, contoh: "m3", "kg", "box")
- [x] Pastikan tidak ada extra field di request body.
- [x] Untuk PUT update, hanya send field yang berubah atau semua? (Spec bilang all optional, ambil saja yang user isi).

### Bagian 5: Testing dan Integrasi UI
- [x] Pastikan setiap halaman (list, detail, create, update, delete) menampilkan error message yang sesuai.
- [x] Pastikan form create require field: `supplierId`, `namaMaterial`, `hargaPerUnit`, `jumlah`.

Catatan eksekusi Bagian 5:
- Halaman list tidak lagi redirect diam-diam saat fetch purchase gagal; pesan error sekarang dirender di `app/catat-pembelian/page.tsx`.
- Halaman detail tidak lagi langsung `router.push()` saat GET detail gagal; pesan error ditampilkan di halaman, dan delete purchase sekarang terhubung ke UI detail dengan feedback error jika DELETE gagal.
- Halaman create dan update sekarang punya initial-load error state yang terlihat user saat supplier/purchase gagal dimuat.
- Form create tidak lagi memaksa `unit` sebagai field wajib; validasi UI sekarang hanya mewajibkan `supplierId`, `namaMaterial`, `hargaPerUnit`, dan `jumlah` sesuai spec.

### Bagian 6: Documentation & Type Safety
- [x] Update JSDoc untuk setiap fungsi dengan parameter, return type, error handling.
- [x] Catat mapping status code -> error message di file atau komentar.
- [x] Pastikan TypeScript interface `PurchaseDetailResponse` sesuai dengan response API.
- [x] Dokumentasi bahwa response dari API untuk GET detail/create/update include `supplierId` populated dengan supplier data (not just ID).

## Acceptance Criteria
- ✅ Fungsi DELETE `deletePurchase(id)` sudah diimplementasikan.
- ✅ Semua operasi purchase (GET list, GET detail, POST create, PUT update, DELETE) menangani status code sesuai spec.
- ✅ Status 201 untuk create di-handle dengan benar (bukan diperlakukan 200).
- ✅ Error message spesifik per status code (401, 404, 400, 405, 500).
- ✅ Response JSON parse di-validate (try-catch).
- ✅ Token validation (401) ditangani konsisten di semua operasi.
- ✅ Request body field hanya send yang sesuai dengan spec (tidak ada extra field).
- ✅ Dokumentasi bahwa `totalHarga` auto-calculated backend.
- ✅ Tidak ada regresi pada alur yang sudah ada (GET list, GET detail, POST create, PUT update).

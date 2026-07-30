# Planning: Status Code Handling untuk `/api/branch-manager/supplier` di `/app/kelola-pemasok-material`

## Tujuan
Menambahkan handling status code yang lebih spesifik untuk operasi supplier (GET list, GET detail, POST create, PUT update, DELETE) pada halaman `/app/kelola-pemasok-material`, sesuai kontrak MekarJS ERP Core Service API.

## Scope
- Entry point: `app/kelola-pemasok-material/page.tsx`
- Detail page: `app/kelola-pemasok-material/[id]/detail/page.tsx`
- Create page: `app/kelola-pemasok-material/create/page.tsx`
- Update page: `app/kelola-pemasok-material/[id]/update/page.tsx`
- Server actions: `lib/actions/supplier.ts`
- API target: `POST/GET/PUT/DELETE /api/branch-manager/supplier*`

## Status Code yang Perlu Ditangani

### GET /api/branch-manager/supplier (List)
- `200`: Daftar supplier berhasil diambil
- `401`: Token tidak ada atau tidak valid
- `405`: Method tidak diizinkan
- `500`: Kesalahan internal server
- **Query parameters** (optional): `isActive`, `namaPerusahaan`

### GET /api/branch-manager/supplier/{id} (Detail)
- `200`: Detail supplier berhasil diambil
- `400`: ID tidak valid atau request tidak dapat diproses
- `401`: Token tidak ada atau tidak valid
- `404`: Supplier tidak ditemukan
- `405`: Method tidak diizinkan

### POST /api/branch-manager/supplier (Create)
- `201`: Supplier berhasil dibuat (BUKAN 200!)
- `400`: Validasi gagal atau data supplier tidak valid
- `401`: Token tidak ada atau tidak valid
- `405`: Method tidak diizinkan
- **Required field**: `namaPerusahaan` (wajib)
- **Optional field**: `email`, `kontak`, `alamatPerusahaan`, `materialYangDiSupply[]`, `isActive`

### PUT /api/branch-manager/supplier/{id} (Update)
- `200`: Data supplier berhasil diperbarui
- `400`: Validasi gagal atau ID tidak valid
- `401`: Token tidak ada atau tidak valid
- `404`: Supplier tidak ditemukan
- `405`: Method tidak diizinkan
- **All fields** optional di update

### DELETE /api/branch-manager/supplier/{id} (Delete)
- `200`: Supplier berhasil dihapus
- `400`: ID tidak valid atau request tidak dapat diproses
- `401`: Token tidak ada atau tidak valid
- `404`: Supplier tidak ditemukan
- `405`: Method tidak diizinkan

## Issues Ditemukan dari Audit

### Issue 1: Query Parameters Tidak Diimplementasikan
- **Lokasi**: `lib/actions/supplier.ts` line 7 (`getSales()`)
- **Problem**: API support filter `isActive` dan `namaPerusahaan`, tapi implementasi tidak.
- **Impact**: User tidak bisa filter supplier by status atau search by name dari frontend.

### Issue 2: Status 201 vs 200
- **Lokasi**: `lib/actions/supplier.ts` line 59 (`createSupplier()`)
- **Problem**: API return `201` untuk create, implementasi cek `response.ok` (aman, tapi tidak eksplisit).
- **Impact**: Kecil, karena `response.ok` benar untuk 200-299, tapi perlu didokumentasikan.

### Issue 3: Generic Error Messages
- **Lokasi**: `lib/actions/supplier.ts` semua fungsi
- **Problem**: Semua error masuk `if (!response.ok)` dengan throw message generic.
- **Impact**: User tidak tahu perbedaan antara 401 (token expired), 404 (not found), 400 (validasi error).

### Issue 4: Missing Response Validation
- **Lokasi**: `lib/actions/supplier.ts` semua fungsi
- **Problem**: `response.json()` tidak di-wrap try-catch untuk kasus response body tidak valid JSON.
- **Impact**: Kalau server return text/html di error, frontend bisa crash.

## Action Items

### Bagian 1: Implementasi Query Parameters di GET List
- [x] Tambahkan parameter `isActive?: boolean` dan `namaPerusahaan?: string` ke fungsi `getSuppliers()`.
- [x] Build query string dengan URLSearchParams jika parameter ada.
- [x] Contoh: `${API_BASE_URL}/api/branch-manager/supplier?isActive=true&namaPerusahaan=Sumber`
- [x] Update halaman list untuk pass filter dari user input ke `getSuppliers()`.

### Bagian 2: Status Code Specific Error Handling
- [x] Buat helper function `mapSupplierErrorMessage(status: number, errorBody?: any): string`.
- [x] Mapping untuk setiap status:
  - `401`: "Session Anda telah berakhir, silakan login kembali"
  - `404`: "Supplier tidak ditemukan"
  - `400`: `errorBody.message` atau "Data tidak valid"
  - `405`: "Method tidak diizinkan"
  - `500`: "Kesalahan server, coba lagi nanti"
- [x] Update `getSuppliers()` untuk handle 401, 405, 500 dengan pesan spesifik.
- [x] Update `getSupplierById()` untuk handle 400, 401, 404, 405.
- [x] Update `createSupplier()` untuk explicit cek 201 atau handle 400, 401, 405.
- [x] Update `updateSupplier()` untuk explicit cek 200 dan handle 400, 401, 404, 405.
- [x] Update `deleteSupplier()` untuk explicit cek 200 dan handle 400, 401, 404, 405.

### Bagian 3: Response Body Validation
- [x] Wrap semua `response.json()` dalam try-catch untuk JSON parse error.
- [x] Jika parse gagal, throw error dengan pesan "Response format tidak valid dari server".

### Bagian 4: Request Body Validation
- [x] Pastikan POST create hanya send required + optional fields sesuai spec (tidak ada extra field).
- [x] Validasi tipe data sebelum send: `namaPerusahaan` string, `isActive` boolean, `materialYangDiSupply` array.
- [x] Validasi PUT update: hanya send field yang berubah atau semua field yang ada? (Spec bilang semua optional, ambil saja semua).

### Bagian 5: Integrasi UI
- [x] Pastikan setiap halaman (list, detail, create, update, delete) menampilkan error message yang sesuai.
- [x] Pastikan form create minimal require field `namaPerusahaan`.

### Catatan Eksekusi
- Halaman list sekarang membaca `searchParams` untuk `isActive` dan `namaPerusahaan`, menyediakan form filter GET, dan menampilkan error fetch inline tanpa redirect ke beranda.
- Halaman detail sekarang menampilkan error fetch dan delete secara inline; `alert()` dan redirect diam-diam dihapus agar pesan API tetap terlihat.
- Form create kini hanya mewajibkan `namaPerusahaan`; field email, kontak, alamat, dan material supply tetap opsional dan hanya divalidasi bila diisi.
- Form update dilonggarkan agar field opsional tidak memblokir submit, serta menampilkan error load awal secara inline jika detail supplier gagal diambil.

### Bagian 6: Dokumentasi
- [x] Update JSDoc untuk setiap fungsi dengan parameter, return type, error handling.
- [x] Catat mapping status code -> error message di file atau komentar.

## Acceptance Criteria
- ✅ GET list support query parameters `isActive` dan `namaPerusahaan`.
- ✅ Semua operasi supplier (GET list, GET detail, POST create, PUT update, DELETE) menangani status code sesuai spec.
- ✅ Status 201 untuk create di-handle dengan benar (bukan diperlakukan 200).
- ✅ Error message spesifik per status code (401, 404, 400, 405, 500).
- ✅ Response JSON parse di-validate (try-catch).
- ✅ Token validation (401) ditangani konsisten di semua operasi.
- ✅ Request body hanya send field yang sesuai dengan spec.
- ✅ Tidak ada regresi pada alur yang sudah ada.

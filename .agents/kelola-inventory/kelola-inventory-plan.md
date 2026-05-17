# Planning: Status Code Handling untuk `/api/branch-manager/inventory` di `/app/kelola-inventory`

## Tujuan
Menambahkan handling status code yang lebih spesifik untuk operasi inventory (GET list, GET detail, POST create, PUT update, DELETE) pada halaman `/app/kelola-inventory`, sesuai kontrak MekarJS ERP Core Service API.

## Scope
- Entry point: `app/kelola-inventory/page.tsx`
- Detail page: `app/kelola-inventory/[id]/detail/page.tsx`
- Create page: `app/kelola-inventory/create/page.tsx`
- Update page: `app/kelola-inventory/[id]/update/page.tsx`
- Server actions: `lib/actions/inventory.ts`
- API target: `POST/GET/PUT/DELETE /api/branch-manager/inventory*`

## Status Code yang Perlu Ditangani

### GET /api/branch-manager/inventory (List)
- `200`: Daftar inventory berhasil diambil
- `401`: Token tidak ada atau tidak valid
- `405`: Method tidak diizinkan
- `500`: Kesalahan internal server

### GET /api/branch-manager/inventory/{id} (Detail)
- `200`: Detail inventory berhasil diambil
- `400`: ID tidak valid atau request tidak dapat diproses
- `401`: Token tidak ada atau tidak valid
- `404`: Inventory tidak ditemukan
- `405`: Method tidak diizinkan

### POST /api/branch-manager/inventory (Create)
- `201`: Inventory berhasil dibuat (BUKAN 200!)
- `400`: Validasi gagal, data tidak valid, atau **kombinasi produkId + gudangId sudah ada** (unique constraint)
- `401`: Token tidak ada atau tidak valid
- `405`: Method tidak diizinkan
- **Required fields**: `produkId`, `gudangId`
- **Optional fields**: `jumlah`, `stokMinimum`

### PUT /api/branch-manager/inventory/{id} (Update)
- `200`: Data inventory berhasil diperbarui
- `400`: Validasi gagal atau ID tidak valid
- `401`: Token tidak ada atau tidak valid
- `404`: Inventory tidak ditemukan
- `405`: Method tidak diizinkan
- **All fields** optional di update

### DELETE /api/branch-manager/inventory/{id} (Delete)
- `200`: Inventory berhasil dihapus
- `400`: ID tidak valid atau request tidak dapat diproses
- `401`: Token tidak ada atau tidak valid
- `404`: Inventory tidak ditemukan
- `405`: Method tidak diizinkan

## Issues Ditemukan dari Audit

### Issue 1: Status 201 untuk Create Tidak Eksplisit
- **Lokasi**: `lib/actions/inventory.ts` line 32 (`createInventory()`)
- **Problem**: API return `201` untuk create, implementasi cek `response.ok` (aman, tapi tidak eksplisit).
- **Impact**: Kecil, karena `response.ok` benar untuk 200-299, tapi perlu dokumentasikan.

### Issue 2: Generic Error Messages
- **Lokasi**: `lib/actions/inventory.ts` semua fungsi
- **Problem**: Semua error masuk `if (!response.ok)` dengan throw message generic.
- **Impact**: User tidak tahu perbedaan antara 401 (token expired), 404 (not found), 400 (validasi/duplicate), 405, 500.

### Issue 3: Duplicate Key Error Tidak Ditangani Khusus
- **Lokasi**: `lib/actions/inventory.ts` line 56 (`createInventory()`)
- **Problem**: 
  - API return 400 untuk "kombinasi produkId + gudangId sudah ada"
  - Kode treat 400 generic, tidak membedakan duplicate key vs validasi error
- **Impact**: User tidak tahu bahwa mereka perlu pilih kombinasi produk + gudang yang berbeda.

### Issue 4: Missing Response Validation
- **Lokasi**: `lib/actions/inventory.ts` semua fungsi
- **Problem**: `response.json()` tidak di-wrap try-catch untuk JSON parse error.
- **Impact**: Kalau server return text/html di error, kode bisa crash.

### Issue 5: Request Body Validation
- **Lokasi**: `lib/actions/inventory.ts` line 35 (`createInventory()`)
- **Problem**: 
  - Kode send `produkId`, `gudangId`, `jumlah`, `stokMinimum` semuanya
  - API require hanya `produkId`, `gudangId` (lainnya optional)
  - Kode selalu send semua field meskipun `jumlah` dan `stokMinimum` bisa optional
- **Impact**: Minor, tapi perlu dokumentasi yang jelas untuk optional fields.

## Action Items

### Bagian 1: Status Code Specific Error Handling
- [x] Buat helper function `mapInventoryErrorMessage(status: number, errorBody?: any, operation?: 'create' | 'update'): string`.
- [x] Mapping untuk setiap status:
  - `400`: 
    - Jika operation === 'create' dan error mention "duplicate" atau "combination": "Kombinasi produk dan gudang sudah ada, pilih kombinasi lain"
    - Else: `errorBody.message` atau "Data tidak valid"
  - `401`: "Session Anda telah berakhir, silakan login kembali"
  - `404`: "Inventory tidak ditemukan"
  - `405`: "Method tidak diizinkan"
  - `500`: "Kesalahan server, coba lagi nanti"
- [x] Update `getInventories()` untuk handle 401, 405, 500.
- [x] Update `getInventoryById()` untuk handle 400, 401, 404, 405.
- [x] Update `createInventory()` untuk explicit cek 201 dan handle 400 (dengan special case untuk duplicate), 401, 405.
- [x] Update `updateInventory()` untuk explicit cek 200 dan handle 400, 401, 404, 405.
- [x] Update `deleteInventory()` untuk explicit cek 200 dan handle 400, 401, 404, 405.

### Bagian 2: Request Body Validation & Documentation
- [x] Dokumentasi yang jelas untuk optional fields di POST create:
  - Required: `produkId` (string), `gudangId` (string)
  - Optional: `jumlah` (number, default?), `stokMinimum` (number, default?)
- [x] Dokumentasi yang jelas untuk PUT update:
  - All fields optional (user bisa update sebagian field)
  - Query apakah combination produkId + gudangId bisa berubah saat update? (update ke kombinasi yang sudah ada = error?)
- [x] Update JSDoc untuk kedua fungsi.

### Bagian 3: Response Body Validation & Parsing
- [x] Wrap semua `response.json()` dalam try-catch untuk JSON parse error.
- [x] Jika parse gagal, throw error dengan pesan "Response format tidak valid dari server".
- [x] Dokumentasi bahwa response untuk create/update include populated object (produkId & gudangId include detail produk & gudang, bukan hanya ID).

### Bagian 4: Duplicate Key Handling di UI
- [x] Form create harus:
  - Require field `produkId` dan `gudangId` (dropdown/select)
  - Jika user pilih kombinasi yang sudah ada, show friendly error message: "Kombinasi produk dan gudang sudah ada, silakan pilih yang lain"
  - Mungkin perlu show existing combinations di form (atau warning ketika kedua field sudah diisi)
- [x] Form update:
  - Clarify apakah user boleh ubah produkId dan gudangId
  - Jika boleh, perlu handle case "update ke kombinasi yang sudah ada"

Catatan eksekusi:
- Form create sekarang memuat daftar inventory yang sudah ada untuk menampilkan gudang-gudang yang sudah dipakai oleh produk terpilih, memberi warning saat kombinasi bentrok, dan menahan submit sebelum request dikirim.
- Form update sekarang menjelaskan bahwa produk dan gudang boleh diubah selama kombinasi tetap unik, memberi warning jika kombinasi baru bentrok dengan inventory lain, dan menahan submit untuk kombinasi duplikat.
- Server action juga tetap memetakan duplicate error create/update ke pesan yang konsisten untuk menutup race condition jika bentrok baru terjadi saat submit.

### Bagian 6: Documentation & Type Safety
- [x] Update TypeScript interface `InventoryCreateResponse` jika response format berbeda dari yang di-spec.
- [x] Update JSDoc untuk setiap fungsi dengan parameter, return type, error handling detail.
- [x] Catat mapping status code -> error message di komentar atau docs.
- [x] Dokumentasi tentang populated response (produkId & gudangId tidak hanya ID).

## Acceptance Criteria
- ✅ Semua operasi inventory (GET list, GET detail, POST create, PUT update, DELETE) menangani status code sesuai spec.
- ✅ Status 201 untuk create di-handle dengan benar.
- ✅ Error message spesifik per status code (400, 401, 404, 405, 500).
- ✅ Duplicate key error (400 dari create) ditampilkan dengan pesan yang jelas ke user.
- ✅ Response JSON parse di-validate (try-catch).
- ✅ Token validation (401) ditangani konsisten di semua operasi.
- ✅ Request body validation jelas (required vs optional fields).
- ✅ UI form create menangani duplicate key error dengan graceful.
- ✅ Tidak ada regresi pada alur yang sudah ada (GET list, GET detail, POST create, PUT update, DELETE).

# Planning: Status Code Handling untuk `/api/branch-manager/account/profile` di `/app/profil-kepala-cabang`

## Tujuan
Menambahkan handling status code yang lebih spesifik untuk operasi profile pada halaman `/app/profil-kepala-cabang`, sesuai kontrak MekarJS ERP Core Service API.

## Scope
- Entry point: `app/profil-kepala-cabang/page.tsx`
- Server actions: `lib/actions/profile.ts`
- Shared types: `types/profile.ts`
- API target: `GET /api/branch-manager/account/profile`

## Endpoint Detail

### GET /api/branch-manager/account/profile (Read-Only)
- **Description**: Mengambil data profil branch manager berdasarkan user dari bearer token.
- **Method**: GET (read-only, no POST/PUT/PATCH/DELETE)
- **Authentication**: Required (Bearer token)
- **Response**: Object dengan `message` dan `branchManager` (populated with `cabangId`)
- **Status Codes**:
  - `200`: Profil branch manager berhasil diambil
  - `401`: Token tidak ada atau tidak valid
  - `403`: Role bukan branch-manager atau akses ditolak
  - `404`: Branch manager tidak ditemukan
  - `405`: Method tidak diizinkan
  - `500`: Kesalahan internal server

## Klarifikasi API via MCP
- [x] MCP OpenAPI search dijalankan untuk endpoint `/api/branch-manager/account/profile`
- [x] Endpoint yang ditemukan hanya `GET /api/branch-manager/account/profile`
- [x] Tidak ada endpoint `PUT` atau `PATCH` untuk update profile pada surface branch-manager account
- [x] Keputusan implementasi: halaman profile tetap **read-only**

## Hasil Eksekusi Audit

### Issue 1: Status 403 (Forbidden) Tidak Ditangani
- **Status**: [x] Fixed
- **Masalah lama**:
  - `getProfile()` hanya mengecek `response.ok`
  - `403` bercampur dengan semua error lain
- **Perbaikan**:
  - Ditambahkan `mapProfileErrorMessage()` di `lib/actions/profile.ts`
  - Ditambahkan `ProfileActionError` dengan properti `status`
  - Halaman sekarang menampilkan state UI khusus untuk permission issue
- **Dampak**:
  - User sekarang melihat pesan bahwa halaman ini khusus untuk kepala cabang

### Issue 2: Status 404 Tidak Ditangani Khusus
- **Status**: [x] Fixed
- **Masalah lama**:
  - `404` ditangani sebagai generic error
- **Perbaikan**:
  - `404` dimapping ke pesan: `Data profil Anda tidak ditemukan, silakan hubungi administrator`
  - UI menampilkan state khusus dengan opsi `Coba Lagi` dan `Logout`
- **Dampak**:
  - User dapat membedakan profil hilang vs session expired

### Issue 3: Generic Error Messages
- **Status**: [x] Fixed
- **Masalah lama**:
  - Semua status non-200 dilempar sebagai `Failed to fetch profile`
- **Perbaikan**:
  - Mapping status code spesifik:
    - `401`: `Session Anda telah berakhir, silakan login kembali`
    - `403`: `Anda tidak memiliki akses untuk melihat profil ini (role tidak sesuai)`
    - `404`: `Data profil Anda tidak ditemukan, silakan hubungi administrator`
    - `405`: `Method tidak diizinkan`
    - `500+`: `Kesalahan server, coba lagi nanti`
- **Dampak**:
  - Error message kini sesuai kontrak API dan lebih mudah dipahami user

### Issue 4: Missing Response Validation
- **Status**: [x] Fixed
- **Masalah lama**:
  - `response.json()` dipanggil tanpa try-catch
  - Tidak ada validasi struktur `message` + `branchManager`
- **Perbaikan**:
  - Ditambahkan `safeJsonParse()` dengan try-catch
  - Ditambahkan `isBranchManagerProfile()`
  - Ditambahkan `isProfileResponse()` untuk memvalidasi response success sebelum return
- **Dampak**:
  - Response body invalid tidak lagi menghasilkan crash yang ambigu

### Issue 5: No Update Profile Function
- **Status**: [x] Clarified
- **Masalah lama**:
  - Belum jelas apakah profile seharusnya bisa di-update
- **Perbaikan**:
  - Dicek lewat MCP OpenAPI spec: tidak ada `PUT/PATCH /api/branch-manager/account/profile`
  - Tidak ditambahkan `updateProfile()` karena API memang read-only
  - Dokumentasi markdown diperbarui untuk menegaskan keputusan read-only
- **Dampak**:
  - UI dan action tidak lagi diasumsikan perlu surface update yang tidak didukung backend

## Action Items

### Bagian 1: Status Code Specific Error Handling
- [x] Buat helper function `mapProfileErrorMessage(status: number, errorBody?: ...)`
- [x] Mapping untuk `401`, `403`, `404`, `405`, `500`
- [x] Update `getProfile()` untuk melempar error spesifik per status
- [x] Tambahkan JSDoc pada `getProfile()`

### Bagian 2: Response Body Validation & Parsing
- [x] Wrap `response.json()` dalam try-catch
- [x] Parse failure melempar `Response format tidak valid dari server`
- [x] Validasi bahwa response success mengandung `message` dan `branchManager`

### Bagian 3: Permission & Role Validation
- [x] `403` ditangani sebagai permission issue, bukan generic error
- [x] UI menampilkan pesan `Halaman ini khusus untuk kepala cabang`
- [x] UI tidak lagi redirect paksa untuk `403`

### Bagian 4: 404 Handling - User Data Not Found
- [x] `404` ditangani dengan pesan yang berbeda dari `401`
- [x] UI menampilkan opsi `Coba Lagi`
- [x] UI menampilkan opsi `Logout`

### Bagian 5: Clarify API Spec - Update Profile
- [x] Dicek via MCP bahwa tidak ada endpoint update profile branch-manager
- [x] Didokumentasikan bahwa profile bersifat read-only
- [x] UI tidak menambahkan edit/update form

### Bagian 6: UI Integration & Testing
- [x] Halaman profil tetap fetch via `getProfile()` saat page load
- [x] `401` tetap redirect ke root/login flow
- [x] `403` tampil sebagai permission UI state
- [x] `404` tampil sebagai not-found UI state
- [x] `405` tampil sebagai unsupported request UI state
- [x] `500` tampil sebagai retryable server error UI state
- [x] Profile data tetap dirender read-only jika request sukses
- [ ] Uji runtime ke API live belum dijalankan dari workspace ini

### Bagian 7: Documentation & Type Safety
- [x] `lib/actions/profile.ts` kini memakai shared `ProfileResponse` dari `types/profile.ts`
- [x] JSDoc `getProfile()` diperbarui
- [x] Mapping status code -> UI behavior didokumentasikan di markdown ini
- [x] Catatan read-only endpoint ditambahkan

## Perubahan Code yang Diterapkan

### `lib/actions/profile.ts`
- Menghapus duplikasi interface `ProfileResponse` lokal
- Mengimpor `ProfileResponse` dan `BranchManagerProfile` dari `types/profile.ts`
- Menambahkan:
  - `ProfileActionError`
  - `mapProfileErrorMessage()`
  - `safeJsonParse()`
  - `isBranchManagerProfile()`
  - `isProfileResponse()`
- Memperbarui:
  - `getProfile()` agar:
    - melempar `ProfileActionError` untuk `401/403/404/405/500`
    - mem-parse response dengan aman
    - memvalidasi struktur response success

### `app/profil-kepala-cabang/page.tsx`
- Menambahkan `getProfileErrorContent()` untuk mapping error -> UI state
- `401` tetap redirect ke `/`
- `403`, `404`, `405`, `500`, dan fallback error sekarang dirender sebagai state error yang user-friendly
- Menambahkan tombol `Coba Lagi`
- Menambahkan `LogoutButton` pada state error
- View profile sukses tetap read-only

### `types/profile.ts`
- Tidak perlu perubahan struktur
- Tetap menjadi source of truth untuk `ProfileResponse` dan `BranchManagerProfile`

## Validation Summary
- [x] Diagnostics editor bersih untuk:
  - `lib/actions/profile.ts`
  - `app/profil-kepala-cabang/page.tsx`
- [x] Pencarian codebase mengonfirmasi tidak ada `updateProfile()` atau surface update profile branch-manager
- [x] MCP OpenAPI search mengonfirmasi endpoint profile hanya `GET`
- [ ] Pengujian runtime terhadap API live belum dijalankan dari environment ini

## Acceptance Criteria
- [x] Error message spesifik per status code (`401`, `403`, `404`, `405`, `500`)
- [x] `403 Forbidden` di-handle sebagai permission issue, bukan generic error
- [x] `404 Not Found` di-handle dengan graceful message dan action
- [x] Response JSON parse di-validate (`try-catch`)
- [x] UI handle semua status code dengan pesan yang user-friendly
- [x] Clarify apakah ada `PUT/PATCH` update endpoint atau profile read-only saja
- [x] Tidak ada regresi pada alur GET profile di file yang disentuh

## Catatan Penting
- Endpoint profile branch-manager pada API ini bersifat **read-only**.
- `401` diperlakukan sebagai session problem dan tetap redirect ke root/login flow.
- `403`, `404`, `405`, dan `500` sekarang tidak lagi hilang di balik `redirect("/")`, tetapi ditampilkan sebagai state UI yang eksplisit.

# Planning: Status Code Handling untuk `/api/branch-manager/account/profile` di `/app/profil-kepala-cabang`

## Tujuan
Menambahkan handling status code yang lebih spesifik untuk operasi profile pada halaman `/app/profil-kepala-cabang`, sesuai kontrak MekarJS ERP Core Service API.

## Scope
- Entry point: `app/profil-kepala-cabang/page.tsx`
- Server actions: `lib/actions/profile.ts`
- API target: `GET /api/branch-manager/account/profile`

## Endpoint Detail

### GET /api/branch-manager/account/profile (Read-Only)
- **Description**: Mengambil data profil branch manager berdasarkan user dari bearer token.
- **Method**: GET (read-only, no POST/PUT/DELETE)
- **Authentication**: Required (Bearer token)
- **Response**: Object dengan `message` dan `branchManager` (populated with cabangId)

## Status Code yang Perlu Ditangani

- `200`: Profil branch manager berhasil diambil
- `401`: Token tidak ada atau tidak valid
- `403`: Role bukan branch-manager atau akses ditolak (permission denied)
- `404`: Branch manager tidak ditemukan (user dihapus tapi token masih valid?)
- `405`: Method tidak diizinkan
- `500`: Kesalahan internal server

## Issues Ditemukan dari Audit

### Issue 1: Status 403 (Forbidden) Tidak Ditangani
- **Lokasi**: `lib/actions/profile.ts` line 45 (`getProfile()`)
- **Problem**: 
  - API support status 403 untuk "role bukan branch-manager atau akses ditolak"
  - Kode hanya cek `response.ok`, tidak membedakan 403 vs 401
- **Impact**: User dengan role berbeda (misal: owner, customer) akan dapat error generic "Failed to fetch profile", padahal perlu pesan "Akses ditolak".

### Issue 2: Status 404 Tidak Ditangani Khusus
- **Lokasi**: `lib/actions/profile.ts` line 45
- **Problem**: 
  - 404 berarti branch manager user tidak ditemukan (sudah dihapus tapi token masih valid)
  - Kode treat generic, tidak membedakan dari error lain
- **Impact**: User tidak tahu apakah session expired (401) atau data user dihapus (404).

### Issue 3: Generic Error Messages
- **Lokasi**: `lib/actions/profile.ts` line 45
- **Problem**: Semua error masuk `if (!response.ok)` dengan throw message generic "Failed to fetch profile".
- **Impact**: User tidak tahu perbedaan antara:
  - 401: Session expired, need to login again
  - 403: Permission denied (role tidak sesuai)
  - 404: User data not found
  - 405: Method not allowed
  - 500: Server error

### Issue 4: Missing Response Validation
- **Lokasi**: `lib/actions/profile.ts` line 46
- **Problem**: `response.json()` tidak di-wrap try-catch untuk JSON parse error.
- **Impact**: Kalau server return text/html di error response, kode bisa crash.

### Issue 5: No Update Profile Function
- **Lokasi**: `lib/actions/profile.ts`
- **Problem**: 
  - API spec hanya support GET, tidak ada PUT/PATCH untuk update profile
  - Kode hanya bisa read profile, tidak bisa update
- **Impact**: Kalau user mau update profile (ubah nama, email, dll), tidak bisa dari UI.

## Action Items

### Bagian 1: Status Code Specific Error Handling
- [ ] Buat helper function `mapProfileErrorMessage(status: number, errorBody?: any): string`.
- [ ] Mapping untuk setiap status:
  - `401`: "Session Anda telah berakhir, silakan login kembali"
  - `403`: "Anda tidak memiliki akses untuk melihat profil ini (role tidak sesuai)"
  - `404`: "Data profil Anda tidak ditemukan, silakan hubungi administrator"
  - `405`: "Method tidak diizinkan"
  - `500`: "Kesalahan server, coba lagi nanti"
- [ ] Update `getProfile()` untuk handle 401, 403, 404, 405, 500 dengan pesan spesifik.
- [ ] Tambahkan JSDoc yang jelas untuk setiap status code yang mungkin di-return.

### Bagian 2: Response Body Validation & Parsing
- [ ] Wrap `response.json()` dalam try-catch untuk JSON parse error.
- [ ] Jika parse gagal, throw error dengan pesan "Response format tidak valid dari server".
- [ ] Validasi bahwa response include field `message` dan `branchManager` sebelum return.

### Bagian 3: Permission & Role Validation
- [ ] 403 Forbidden bukan error sebenarnya, tapi indicator permission issue:
  - Jika user bukan branch-manager (e.g., owner, customer), API return 403
  - UI perlu handle gracefully: show message "Halaman ini khusus untuk kepala cabang"
  - Mungkin redirect ke halaman yang sesuai dengan role user

### Bagian 4: 404 Handling - User Data Not Found
- [ ] 404 bisa terjadi kalau:
  - User branch manager dihapus dari database
  - Tapi token masih valid (sudah expired login time tapi belum logout)
- [ ] UI perlu handle gracefully:
  - Show message "Data profil tidak ditemukan, silakan logout dan login kembali"
  - Atau auto-logout user

### Bagian 5: Clarify API Spec - Update Profile
- [ ] Cek dengan API owner:
  - Apakah ada endpoint PUT/PATCH `/api/branch-manager/account/profile` untuk update?
  - Atau profile hanya bisa diubah dari admin/super-user?
- [ ] Jika update endpoint ada:
  - Implementasi `updateProfile(data)` function
  - Update JSDoc dengan parameter, return type, error handling
- [ ] Jika update endpoint tidak ada:
  - Dokumentasikan bahwa profile hanya bisa di-read (read-only)
  - UI tidak perlu show edit form atau tombol update

### Bagian 6: UI Integration & Testing
- [ ] Halaman profil-kepala-cabang harus:
  - Fetch profile data via `getProfile()` saat page load
  - Handle 403 dengan pesan & redirect ke halaman sesuai role
  - Handle 404 dengan pesan & option untuk logout
  - Handle 401 dengan redirect ke login
  - Handle 500 dengan pesan retry
  - Display profile data (nama, email, cabang, dll) di read-only view
- [ ] Test skenario:
  - Successful fetch (200)
  - Token expired (401)
  - Role tidak sesuai (403)
  - User data dihapus (404)
  - Method not allowed (405)
  - Server error (500)
  - JSON parse error (response body invalid)

### Bagian 7: Documentation & Type Safety
- [ ] Update TypeScript interface untuk response structure.
- [ ] Update JSDoc untuk `getProfile()` dengan:
  - Description jelas bahwa GET based on bearer token
  - Parameter: none
  - Return type: `ProfileResponse`
  - Throws: error dengan status code message
- [ ] Dokumentasi mapping status code -> error message & UI action.
- [ ] Catat bahwa profile adalah read-only (atau clarify kalau ada update endpoint).

## Acceptance Criteria
- ✅ Error message spesifik per status code (401, 403, 404, 405, 500).
- ✅ 403 Forbidden di-handle sebagai permission issue, bukan generic error.
- ✅ 404 Not Found di-handle dengan graceful message & action (logout?).
- ✅ Response JSON parse di-validate (try-catch).
- ✅ UI handle semua status code dengan pesan yang user-friendly.
- ✅ Clarify: apakah ada PUT/PATCH update endpoint atau profile read-only saja.
- ✅ Tidak ada regresi pada alur yang sudah ada (GET profile).

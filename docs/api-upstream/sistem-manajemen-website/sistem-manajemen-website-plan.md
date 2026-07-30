# Execution Report: `sistem-manajemen-website`

## Status
- Selesai untuk scope yang didukung API aktual.
- Asumsi awal plan tentang endpoint by-ID dan DELETE tidak valid berdasarkan hasil MCP/OpenAPI terbaru.

## Konfirmasi API via MCP

Endpoint yang terverifikasi untuk branch manager landing page adalah:

### `GET /api/branch-manager/landing-page`
- Singleton fetch
- `200` sukses
- `401` unauthorized
- `404` landing page belum pernah dibuat
- `405` method not allowed
- `500` server error

### `POST /api/branch-manager/landing-page`
- Membuat dokumen landing page pertama
- `201` sukses
- `400` landing page sudah ada atau payload tidak lengkap
- `401` unauthorized
- `405` method not allowed

### `PUT /api/branch-manager/landing-page`
- Update singleton landing page
- `200` sukses
- `400` payload tidak valid
- `401` unauthorized
- `404` landing page belum ada
- `405` method not allowed

### Endpoint yang tidak ditemukan di spec MCP
- `GET /api/branch-manager/landing-page/{id}`
- `PUT /api/branch-manager/landing-page/{id}`
- `DELETE /api/branch-manager/landing-page/{id}`

Konsekuensi implementasi:
- Tidak menambahkan `getLandingPageById()`.
- Tidak menambahkan `deleteLandingPage()`.
- Tidak membuat detail page by-ID karena API tidak mendukung surface tersebut.

## Perubahan yang Dieksekusi

### 1. Hardening server action landing page
File: `lib/actions/landingPage.ts`

Perubahan:
- Menambahkan `LandingPageActionError` dengan `status` dan `operation`.
- Menambahkan `mapLandingPageErrorMessage()` untuk `400/401/404/405/500`.
- Menambahkan `safeJsonParse()` agar response invalid tidak crash diam-diam.
- Menambahkan validasi shape response sebelum data dipakai.
- Memperbaiki `updateLandingPage()` agar memakai endpoint singleton root `PUT /api/branch-manager/landing-page`.
- Menambahkan `createLandingPage()` untuk `POST /api/branch-manager/landing-page`.
- Menambahkan JSDoc singkat terkait singleton behavior.

Hasil:
- Error handling sekarang status-aware.
- `404` pada GET singleton bisa dibedakan dari error lain.
- Kontrak API frontend sekarang sesuai dengan spec MCP aktual.

### 2. Penyesuaian type payload create
File: `types/landingPage.ts`

Perubahan:
- Menambahkan `CreateLandingPageData` sebagai alias dari struktur update saat ini.

Hasil:
- Action `createLandingPage()` dan `updateLandingPage()` memakai payload typed yang konsisten.

### 3. Empty state dan error state di halaman utama
File: `app/sistem-manajemen-website/page.tsx`

Perubahan:
- `401` tetap redirect ke `/`.
- `404` dari GET singleton tidak lagi redirect paksa; sekarang dirender sebagai empty state yang valid.
- Empty state menyediakan CTA ke route editor existing: `/sistem-manajemen-website/new/update`.
- Error selain `404` dirender sebagai error state dengan tombol retry.
- Halaman preview tetap memakai data singleton saat fetch sukses.

Hasil:
- UI tidak lagi menganggap semua error fetch sebagai alasan untuk keluar ke halaman login.
- Kondisi “landing page belum ada” sekarang punya surface yang jelas untuk ditindaklanjuti.

### 4. Route editor existing dijadikan create/update mode
File: `app/sistem-manajemen-website/[id]/update/page.tsx`

Perubahan:
- Menambahkan mode internal `create | update`.
- Saat singleton belum ada (`404`), route `new/update` masuk create mode dengan form kosong.
- Saat singleton sudah ada, route dikoreksi ke ID aktual dokumen jika URL memakai placeholder atau ID salah.
- Submit sekarang memilih `createLandingPage()` atau `updateLandingPage()` sesuai mode.
- Pesan status form dibedakan menjadi `success`, `error`, dan `info`.
- Judul, deskripsi, dan label submit mengikuti mode aktif.

Hasil:
- Tidak perlu route create baru untuk mendukung singleton create flow.
- Surface edit lama tetap dipakai, tetapi sekarang konsisten dengan API singleton.

## Scope yang Sengaja Tidak Dikerjakan
- Tidak mengimplementasikan delete landing page karena endpoint DELETE tidak ada di spec MCP.
- Tidak mengimplementasikan get-by-id/detail page karena endpoint by-ID tidak ada di spec MCP.
- Tidak mengubah route structure publik di luar surface yang sudah ada.

## Validasi
- `get_errors` pada file berikut: bersih
  - `lib/actions/landingPage.ts`
  - `types/landingPage.ts`
  - `app/sistem-manajemen-website/page.tsx`
  - `app/sistem-manajemen-website/[id]/update/page.tsx`

## Kesimpulan
- Root cause utama adalah mismatch antara asumsi plan lama dengan kontrak API aktual.
- Implementasi sekarang mengikuti resource singleton yang benar: `GET/POST/PUT` pada root endpoint.
- UI utama dan editor sudah mampu membedakan tiga state penting: data ada, data belum ada, dan error operasional.

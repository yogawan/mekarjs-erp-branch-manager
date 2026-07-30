# Planning: Status Code Handling untuk Login di `/`

## Tujuan
Menambahkan handling status code yang lebih spesifik untuk proses login branch manager pada halaman `/`, sesuai kontrak MekarJS ERP Core Service API.

## Scope
- Entry point: `app/page.tsx`
- Form login: `components/LoginForm.tsx`
- Server action login: `lib/actions/auth.ts`
- API target: `POST /api/branch-manager/account/login`

## Status Code yang Perlu Didukung
- `200`: login berhasil, simpan token dan data branch manager, lanjut redirect ke dashboard
- `400`: email/password tidak valid atau password salah
- `404`: akun branch manager tidak ditemukan
- `405`: method tidak diizinkan
- `500`: kesalahan internal server

## Action Items
- [x] Audit server action `loginAction` untuk membaca `response.status` selain `response.ok`.
- [x] Pemetaan status code ke pesan error yang spesifik dan konsisten dengan respons Core Service API.
- [x] Pastikan error response di-parse dari body JSON ketika tersedia, lalu fallback ke pesan default jika body tidak valid.
- [x] Pertahankan behavior sukses untuk `200`: set cookie `auth_token` dan `branch_manager`, lalu redirect ke `/dashboard-keuangan`.
- [x] Tambahkan handling eksplisit untuk `400`, `404`, `405`, dan `500` agar user mendapat pesan yang lebih jelas.
- [x] Cek ulang bahwa request tetap memakai `Content-Type: application/json` dan body `{ email, password }`.
- [x] Validasi bahwa halaman `/` tetap hanya menjadi entry point visual, sedangkan logika login tetap berada di server action.
- [ ] Uji manual skenario login sukses, password salah, akun tidak ditemukan, dan error server.

## Acceptance Criteria
- Login sukses tetap redirect ke dashboard.
- Semua status error dari endpoint login menghasilkan pesan yang relevan.
- Tidak ada perubahan pada kontrak request ke Core Service API.
- Tidak ada regresi pada alur login yang sudah ada.

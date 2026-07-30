# Execution Report: `kelola-karyawan/presensi`

## Status
- Selesai di level kode untuk scope P2.
- Halaman presensi tidak lagi state-only/manual; sekarang sudah terhubung ke employee attendance API.
- Pengujian runtime terhadap API live belum dijalankan dari environment ini.

## Konfirmasi API via MCP

Endpoint yang terverifikasi untuk branch manager employee attendance:

### `GET /api/branch-manager/employee-attendance`
- Mendukung filter `cabangId`, `employeeId`, `tanggalMulai`, `tanggalSelesai`, `status`, `page`, `limit`
- Status penting: `200`, `400`, `401`, `403`, `405`, `500`

### `GET /api/branch-manager/employee-attendance/{id}`
- Tersedia di spec MCP
- Ditambahkan di action layer untuk melengkapi kontrak API, walau belum dipakai UI

### `POST /api/branch-manager/employee-attendance`
- Status sukses `201`
- Error penting: `400`, `401`, `403`, `404`, `405`, `409`

### `DELETE /api/branch-manager/employee-attendance/{id}`
- Status sukses `200`
- Error penting: `400`, `401`, `403`, `404`, `405`

### Endpoint tambahan yang terdeteksi
- `GET /api/branch-manager/employee-attendance/summary/daily`
- Endpoint ini tidak dipakai pada UI presensi saat ini karena halaman tetap dipertahankan sebagai daily attendance manager berbasis daftar karyawan.

## Perubahan yang Dieksekusi

### 1. Hardening types attendance
File: `types/employeeAttendance.ts`

Perubahan:
- Menambahkan union type untuk `hari` dan `status` attendance.
- Menambahkan `EmployeeAttendanceCreateStatus` agar create flow tidak bisa mengirim `LIBUR`.
- Menambahkan `GetEmployeeAttendancesFilters` dan `CreateEmployeeAttendanceInput`.
- Menambahkan `EmployeeAttendanceDetailResponse` dan `EmployeeAttendanceDeleteResponse`.
- Merapikan field entity agar sesuai shape response MCP.

Hasil:
- Action dan UI sekarang memakai kontrak typed yang lebih ketat.

### 2. Hardening server actions attendance
File: `lib/actions/employeeAttendance.ts`

Perubahan:
- Menambahkan `EmployeeAttendanceActionError` dengan `status` dan `operation`.
- Menambahkan `mapAttendanceErrorMessage()` untuk `400/401/403/404/405/409/500`.
- Menambahkan `safeJsonParse()`.
- Menambahkan type guard dan assertion untuk list, detail, mutation, dan delete response.
- Menambahkan `getEmployeeAttendanceById()` karena MCP mengonfirmasi endpoint detail by id tersedia.
- Memperbarui `getEmployeeAttendances()`, `createEmployeeAttendance()`, dan `deleteEmployeeAttendance()` agar status-aware dan tervalidasi.

Hasil:
- Layer action sekarang aman dipakai UI untuk membedakan unauthorized, forbidden, duplicate, dan validation error.

### 3. Menghubungkan halaman presensi ke API
Files:
- `app/kelola-karyawan/presensi/page.tsx`
- `app/kelola-karyawan/presensi/PresensiClient.tsx`

Perubahan:
- Logika client dipindahkan ke `PresensiClient.tsx` agar `page.tsx` tetap tipis dan mudah dirawat.
- Halaman sekarang fetch daftar employee dan attendance harian sekaligus, lalu merge berdasarkan `employeeId`.
- Filter tanggal existing dipakai sebagai filter API dengan `tanggalMulai` dan `tanggalSelesai` pada hari yang sama.
- Jika attendance memiliki banyak halaman di API, page akan mengambil seluruh halaman attendance lalu menggabungkannya sebelum render.
- Dropdown status diperbarui agar selaras dengan API: `HADIR`, `TELAT`, `IZIN`, `SAKIT`, `ALPHA`.
- Save button global sekarang benar-benar membuat attendance via API untuk semua draft yang belum tersimpan.
- Record attendance yang sudah ada ditampilkan sebagai badge tersimpan dan bisa dihapus via API.
- Ditambahkan status filter di UI dan pagination card untuk daftar karyawan.
- Error dan success banner ditampilkan langsung di halaman.
- Export PDF sekarang memakai status attendance aktual dari state hasil merge API.

Hasil:
- Refresh page tidak lagi menghilangkan data attendance.
- Halaman sekarang mendukung create dan delete attendance dengan UX yang konsisten terhadap capability API.

## Keputusan Implementasi Penting

- UI dipertahankan sebagai **daily attendance manager**, bukan multi-day report explorer.
- Karena itu, filter tanggal diimplementasikan sebagai satu `selectedDate` yang diterjemahkan menjadi `tanggalMulai` dan `tanggalSelesai` pada hari yang sama.
- Update attendance tidak ditambahkan karena MCP tidak menunjukkan endpoint update; untuk record yang sudah tersimpan, surface yang tersedia adalah hapus lalu buat ulang.

## Scope yang Sengaja Tidak Dikerjakan

- Tidak menambahkan date range picker multi-hari karena itu akan mengubah model UX halaman dari presensi harian menjadi report/filter page.
- Tidak memakai endpoint `summary/daily` karena kebutuhan utama P2 adalah menyambungkan page existing ke CRUD attendance dasar.
- Tidak menjalankan live API verification dari environment ini.

## Validasi

- `get_errors` bersih pada file berikut:
  - `types/employeeAttendance.ts`
  - `lib/actions/employeeAttendance.ts`
  - `app/kelola-karyawan/presensi/page.tsx`
  - `app/kelola-karyawan/presensi/PresensiClient.tsx`
- `npx @biomejs/biome check` lulus pada 4 file runtime di atas.
- MCP dipakai untuk memverifikasi `GET list`, `GET by id`, `POST`, `DELETE`, dan keberadaan `summary/daily`.

## Kesimpulan

- Root cause utama P2 memang ada di UI layer: page presensi masih lokal-only walau surface action/types sudah mulai ada.
- Setelah perubahan ini, presensi sudah tersambung ke API dengan filter tanggal harian, status-aware error handling, create flow batch, dan delete flow yang sesuai spec.
- Follow-up yang tersisa terutama live API verification, bukan lagi integrasi dasar.

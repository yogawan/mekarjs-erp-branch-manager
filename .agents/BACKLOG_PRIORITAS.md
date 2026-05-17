# Backlog Prioritas Eksekusi

Dokumen ini merangkum urutan kerja paling masuk akal berdasarkan isi folder `.agents` saat ini.

Prinsip penyusunan prioritas:
- Dahulukan surface yang masih broken atau berisiko route/runtime error.
- Dahulukan fitur yang belum benar-benar terhubung ke API.
- Dahulukan task yang kontrak API-nya sudah cukup jelas untuk dieksekusi tanpa blocker eksternal.
- Tunda live validation dan nice-to-have improvement sampai surface utama stabil.

## Prioritas 1. `kelola-warehouse` ✅

**Status**:
- Selesai di level kode pada 2026-05-17.
- Surface warehouse sekarang konsisten menjadi list/create/delete only.
- Delete flow sudah wired di UI dan route detail/update yang stale sudah dihapus.
- Live API verification belum dijalankan dari workspace ini.
- Detail implementasi ada di `.agents/kelola-warehouse/kelola-warehouse-plan.md`.

## Prioritas 2. `kelola-karyawan/presensi` ✅

**Status**:
- Selesai di level kode pada 2026-05-17.
- Halaman presensi sudah terhubung ke GET/POST/DELETE employee attendance.
- Live API verification belum dijalankan dari workspace ini.
- Detail implementasi ada di `.agents/kelola-karyawan/presensi/presensi-plan.md`.

## Prioritas 3. `kelola-karyawan`

**Alasan**:
- Ada mismatch besar antara UI dengan API employee yang tampaknya tidak mendukung create/update.
- Selama surface create/update masih ada, user akan diarahkan ke flow yang rawan gagal.

**Kerja minimum**:
- Hapus/nonaktifkan create/update surface yang unsupported.
- Pastikan list/detail bersifat read-only + delete sesuai API.
- Tambahkan filter `cabangId` jika memang didukung dan perlu.
- Rapikan pesan UI agar constraint API terlihat jelas.

**Target selesai**:
- Halaman employee selaras dengan capability API aktual.

## Prioritas 4. `catat-permintaan-material`

**Alasan**:
- Inventory forecast masih punya asumsi PUT yang tidak sesuai audit.
- Delete disebut didukung tetapi belum dirapikan secara penuh di UI dan action surface.

**Kerja minimum**:
- Implement delete flow.
- Hapus atau nonaktifkan PUT/update flow yang unsupported.
- Klarifikasi GET by ID berdasarkan MCP terbaru.
- Rapikan types dan route terkait agar tidak menyisakan surface palsu.

**Target selesai**:
- Forecast konsisten ke capability API aktual, idealnya list/create/delete only jika itu hasil verifikasi final.

## Prioritas 5. `kelola-material`

**Alasan**:
- Masih ada keputusan penting tentang POST/PUT product.
- Ini berisiko tinggi karena bisa membuat user memakai create/update flow yang sebenarnya tidak tersedia.

**Kerja minimum**:
- Re-verify endpoint product via MCP/OpenAPI.
- Jika POST/PUT memang tidak ada, ubah surface jadi read-only dan cabut create/update function.
- Jika ternyata ada, rapikan status handling dan response validation.

**Target selesai**:
- Tidak ada lagi ketidakpastian apakah product page bersifat read-only atau CRUD.

## Prioritas 6. `dashboard-keuangan`

**Alasan**:
- Fungsinya sudah ada, tapi banyak duplikasi dan date filter belum tuntas.
- Ini backlog yang jelas, actionable, dan bernilai karena menyentuh data dashboard utama.

**Kerja minimum**:
- Refactor 5 fetch function finance menjadi generic fetch abstraction.
- Implement `startDate` dan `endDate` di server action.
- Sambungkan date range ke UI dashboard.
- Pastikan loading dan error state layak dipakai.

**Target selesai**:
- Dashboard keuangan bisa difilter rentang tanggal tanpa duplikasi logic besar.

## Prioritas 7. `catat-pembelian`

**Alasan**:
- Plan masih menyisakan delete flow, testing, dan kejelasan update form.
- Karena editor aktif user juga sedang berada di plan ini, ini kandidat bagus setelah prioritas struktural di atas.

**Kerja minimum**:
- Pastikan delete purchase benar-benar diimplementasikan dan dipakai UI.
- Rapikan status-specific error handling bila masih ada gap.
- Finalkan keputusan apakah update form allow partial update atau require full payload.
- Perbarui markdown dari planning menjadi execution report jika sudah selesai.

**Target selesai**:
- Purchase flow tidak menyisakan pertanyaan kontrak atau tombol yang belum bekerja.

## Prioritas 8. `catat-penjualan`

**Alasan**:
- Mirip purchase: kebanyakan sudah dipetakan, tetapi masih perlu integrasi/testing/UX error completion.
- Cocok dikerjakan setelah purchase karena pola implementasinya berdekatan.

**Kerja minimum**:
- Lengkapi error handling per status code.
- Pastikan create/list/delete path benar-benar usable.
- Rapikan empty/loading/retry state.
- Tutup gap testing yang masih tercantum di plan.

**Target selesai**:
- Sale flow memiliki kualitas handling setara purchase.

## Prioritas 9. `tanya-ai`

**Alasan**:
- Plan menunjukkan masih banyak pekerjaan inti: endpoint path, request body, response types, rate limit handling, dan UI error flow.
- Surface ini tampak jauh dari execution report, jadi masih berupa backlog nyata.

**Kerja minimum**:
- Verifikasi endpoint AI aktual.
- Rapikan `lib/actions/ai.ts` dan `types/ai.ts`.
- Benahi parsing response dan status handling.
- Perbaiki UI error state agar provider failure tidak terasa seperti crash generik.

**Target selesai**:
- Tanya AI bisa dipakai dengan kontrak request/response yang valid dan error UX yang layak.

## Prioritas 10. Sweep validasi dan follow-up ringan

**Scope**:
- `kelola-pemasok-material`
- `kelola-pembeli-material`
- `kelola-inventory`
- `status-code-login`
- live API verification untuk slice yang secara kode sudah hampir selesai

**Alasan**:
- Ada beberapa area yang bukan broken besar, tetapi masih punya checklist testing/filter/UI yang belum ditutup.
- Lebih efisien dikerjakan sebagai batch validation setelah backlog inti di atas selesai.

**Kerja minimum**:
- Tutup sisa filter/query/UI gap kecil.
- Jalankan live API verification untuk fitur yang sudah stabil di level kode.
- Ubah plan yang sudah selesai secara teknis menjadi execution report ringkas.

**Target selesai**:
- Folder `.agents` lebih konsisten: yang benar-benar selesai punya execution report, yang belum selesai punya backlog aktif yang jelas.

## Bukan Prioritas Utama Saat Ini

Item berikut tidak saya masukkan ke prioritas inti karena statusnya relatif lebih aman atau sudah dekat selesai secara kode:
- `sistem-manajemen-website`
- `profil-kepala-cabang`
- `lacak-perpindahan-inventory`
- `kelola-status-orderan-pembeli-material`

Empat area ini lebih cocok masuk batch live verification dan cleanup ringan, bukan gelombang implementasi utama.

## Urutan Eksekusi yang Disarankan

1. Selesaikan known broken surface dulu: warehouse.
2. Lanjut ke fitur yang benar-benar belum tersambung: presensi.
3. Rapikan mismatch API-contract besar: employee, forecast, product.
4. Setelah surface inti aman, selesaikan dashboard dan transaksi pembelian/penjualan.
5. Tutup dengan AI assistant dan validation sweep lintas fitur.
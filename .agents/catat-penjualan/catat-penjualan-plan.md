# Planning: Status Code Handling untuk `/api/branch-manager/sale` di `/app/catat-penjualan`

## Tujuan
Menambahkan handling status code yang lebih spesifik untuk operasi sale (GET list, GET detail, POST create, PUT update, DELETE) pada halaman `/app/catat-penjualan`, sesuai kontrak MekarJS ERP Core Service API.

## Scope
- Entry point: `app/catat-penjualan/page.tsx`
- Detail page: `app/catat-penjualan/[id]/detail/page.tsx`
- Create page: `app/catat-penjualan/create/page.tsx`
- Update page: `app/catat-penjualan/[id]/update/page.tsx`
- Server actions: `lib/actions/sale.ts`
- API target: `POST/GET/PUT/DELETE /api/branch-manager/sale*`

## Status Code yang Perlu Ditangani

### GET /api/branch-manager/sale (List)
- `200`: Daftar sale berhasil diambil
- `401`: Token tidak ada atau tidak valid
- `405`: Method tidak diizinkan
- `500`: Kesalahan internal server

### GET /api/branch-manager/sale/{id} (Detail)
- `200`: Detail sale berhasil diambil
- `400`: ID tidak valid atau request tidak dapat diproses
- `401`: Token tidak ada atau tidak valid
- `404`: Sale tidak ditemukan
- `405`: Method tidak diizinkan

### POST /api/branch-manager/sale (Create)
- `201`: Sale berhasil dibuat
- `400`: Validasi gagal, field wajib tidak lengkap (customerId, productId, jumlah), atau produk tidak ditemukan
- `401`: Token tidak ada atau tidak valid
- `405`: Method tidak diizinkan

### PUT /api/branch-manager/sale/{id} (Update)
- `200`: Sale berhasil diupdate
- `400`: ID tidak valid atau request tidak dapat diproses
- `401`: Token tidak ada atau tidak valid
- `404`: Sale tidak ditemukan
- `405`: Method tidak diizinkan

### DELETE /api/branch-manager/sale/{id} (Delete)
- `200`: Sale berhasil dihapus
- `400`: ID tidak valid atau request tidak dapat diproses
- `401`: Token tidak ada atau tidak valid
- `404`: Sale tidak ditemukan
- `405`: Method tidak diizinkan

## Action Items

### Bagian 1: Audit dan Pemetaan Status Code
- [x] Audit fungsi `getSales()` di `lib/actions/sale.ts` (line 7) untuk error handling di status 401, 405, 500.
- [x] Audit fungsi `getSaleById(id)` (line 33) untuk error handling di status 400, 401, 404, 405.
- [x] Audit fungsi `createSale(data)` (line 59) untuk membedakan status 201 vs 400, 401, 405.
- [x] Audit fungsi `updateSale(id, data)` (line 90) untuk error handling di status 400, 401, 404, 405.
- [x] Cek apakah ada fungsi `deleteSale(id)` di `sale.ts` - jika tidak ada, tambahkan.

### Bagian 2: Implementasi Status Code Handling
- [x] Tambahkan helper function untuk mapping response.status ke pesan error yang spesifik per operasi.
- [x] Update `getSales()` untuk cek status dan throw error dengan konteks yang jelas (401, 405, 500).
- [x] Update `getSaleById(id)` untuk handle 400, 401, 404, 405 dengan pesan yang berbeda.
- [x] Update `createSale(data)` untuk pastikan 201 disebut sebagai success (bukan 200).
- [x] Update `updateSale(id, data)` untuk handle 400, 401, 404, 405.
- [x] Implementasi `deleteSale(id)` dengan handling 400, 401, 404, 405.

### Bagian 3: Validasi Request Body dan Headers
- [x] Pastikan semua fungsi mengirim `Authorization: Bearer ${token}`.
- [x] Pastikan semua fungsi mengirim `Content-Type: application/json`.
- [x] Validasi body untuk POST/PUT: `customerId`, `productId`, `jumlah` wajib dan tipe tepat.
- [x] Pastikan GET tidak mengirim body.
- [x] Pastikan cache directive `no-store` konsisten di semua operasi GET (untuk fetch fresh data).

### Bagian 4: Integrasi Frontend
- [x] Setiap halaman catat-penjualan (list, detail, create, update, delete) harus menampilkan error message yang sesuai dengan status code.
- [x] Pastikan halaman list bisa refresh dan handle 500 dengan graceful.
- [x] Pastikan create form menampilkan pesan validasi dari API (400).

Catatan eksekusi Bagian 4:
- Halaman list di `app/catat-penjualan/page.tsx` tidak lagi redirect diam-diam saat fetch sale gagal; pesan error sekarang ditampilkan di halaman dengan aksi retry sederhana.
- Halaman detail di `app/catat-penjualan/[id]/detail/page.tsx` tidak lagi langsung me-redirect saat GET detail gagal; error ditampilkan di halaman, dan operasi delete sale sekarang terhubung ke UI detail dengan feedback error jika DELETE gagal.
- Halaman create dan update sekarang memisahkan initial load error dari submit error, sehingga kegagalan memuat customer/product atau data sale tidak lagi terlihat seperti validasi form biasa.
- Form create menampilkan pesan error dari server action `createSale()` untuk kasus validasi `400`, termasuk kegagalan field wajib atau referensi product/customer yang tidak valid.

### Bagian 5: Dokumentasi
- [x] Update atau buat JSDoc untuk setiap fungsi dengan parameter, return type, dan throw error yang mungkin.
- [x] Catat mapping status code -> error message di README atau docs internal.

## Acceptance Criteria
- Semua operasi sale (GET list, GET detail, POST create, PUT update, DELETE) menangani status code sesuai spesifikasi API.
- Tidak ada generic "Failed to fetch/create..." message tanpa konteks status code.
- Token validation (401) ditangani secara konsisten di semua operasi (throw Unauthorized).
- Method DELETE sudah diimplementasikan di `lib/actions/sale.ts` dan siap dipakai di UI.
- Request headers (Authorization, Content-Type) selalu dikirim dengan benar.
- Response body di-parse dengan aman (try-catch untuk JSON parsing).
- Tidak ada regresi pada alur yang sudah ada (GET list, GET detail, POST create, PUT update).

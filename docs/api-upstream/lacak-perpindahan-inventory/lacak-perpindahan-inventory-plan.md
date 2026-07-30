# Planning: Critical Fixes & Status Code Handling untuk `/api/branch-manager/inventory-movement` di `/app/lacak-perpindahan-inventory`

## Tujuan
Memperbaiki integrasi inventory movement agar hanya memakai endpoint yang benar-benar didukung API, menutup bug DELETE yang kritis, menambahkan validasi request yang sesuai tipe mutasi, dan memperjelas error handling per status code.

## Scope
- Entry point aktif: `app/lacak-perpindahan-inventory/page.tsx`, `app/lacak-perpindahan-inventory/create/page.tsx`, `app/lacak-perpindahan-inventory/MovementListClient.tsx`
- Entry point yang dihapus karena tidak didukung API: `app/lacak-perpindahan-inventory/[id]/detail/page.tsx`, `app/lacak-perpindahan-inventory/[id]/update/page.tsx`
- Server actions: `lib/actions/inventoryMovement.ts`
- Types: `types/inventoryMovement.ts`
- API target yang dipakai: `GET /api/branch-manager/inventory-movement`, `POST /api/branch-manager/inventory-movement`, `DELETE /api/branch-manager/inventory-movement/{id}`

## Endpoint Status

### Supported by API Spec
- `GET /api/branch-manager/inventory-movement`
- `POST /api/branch-manager/inventory-movement`
- `DELETE /api/branch-manager/inventory-movement/{id}`

### Not Supported by API Spec
- `GET /api/branch-manager/inventory-movement/{id}`
- `PUT /api/branch-manager/inventory-movement/{id}`

Keputusan implementasi: fitur inventory movement sekarang **list + create + delete only**.

## Hasil Eksekusi Audit

### Issue 1: CRITICAL BUG - DELETE Endpoint Menggunakan Wrong Endpoint
- **Status**: [x] Fixed
- **Masalah lama**:
  ```typescript
  `${API_BASE_URL}/api/branch-manager/inventory-forecast/${id}`
  ```
- **Perbaikan**:
  ```typescript
  `${API_BASE_URL}/api/branch-manager/inventory-movement/${id}`
  ```
- **Dampak perbaikan**: delete sekarang menargetkan resource yang benar.

### Issue 2: GET by ID & PUT Endpoints Tidak Didukung API
- **Status**: [x] Fixed
- **Keputusan**: karena API spec hanya mendukung GET list, POST, dan DELETE, maka GET by ID dan PUT dihapus dari frontend.
- **Perubahan yang dilakukan**:
  - Hapus `getInventoryMovementById()` dari `lib/actions/inventoryMovement.ts`
  - Hapus `updateInventoryMovement()` dari `lib/actions/inventoryMovement.ts`
  - Hapus `InventoryMovementDetailResponse` dari `types/inventoryMovement.ts`
  - Hapus halaman detail dan update dari `app/lacak-perpindahan-inventory/[id]/`
  - Hapus tombol `Detail` dan `Ubah` dari list page

### Issue 3: POST Status 201 Tidak Explicitly Handled
- **Status**: [x] Fixed
- `createInventoryMovement()` sekarang mewajibkan `response.status === 201`.

### Issue 4: Request Body Validation Issue - Type Confusion
- **Status**: [x] Fixed
- Ditambahkan validasi `validateInventoryMovementRequest()` di server action.
- Ditambahkan type union `InventoryMovementCreateInput` untuk memisahkan kebutuhan payload:
  - `MASUK` / `KELUAR` wajib `gudangId`
  - `TRANSFER` wajib `gudangAsalId` dan `gudangTujuanId`

### Issue 5: Generic Error Messages Across All Status Codes
- **Status**: [x] Fixed
- Ditambahkan `mapInventoryMovementErrorMessage()` untuk handling:
  - `400`: validasi request
  - `401`: session berakhir
  - `404`: mutasi stok tidak ditemukan
  - `405`: method tidak diizinkan
  - `500+`: kesalahan server

### Issue 6: Response JSON Parsing Not Safe
- **Status**: [x] Fixed
- Ditambahkan `safeJsonParse()` untuk semua response JSON parsing yang disentuh.

### Issue 7: No Validation for Movement Type-Specific Requirements
- **Status**: [x] Fixed
- Validasi sekarang ada di dua lapisan:
  - client form pada halaman create
  - server action `createInventoryMovement()`

## Action Items

### Bagian 1: Fix DELETE Endpoint Bug
- [x] Endpoint DELETE diperbaiki ke `/api/branch-manager/inventory-movement/{id}`
- [x] Delete flow di UI list sekarang memakai `deleteInventoryMovement()`
- [x] Tidak ada lagi referensi ke endpoint `inventory-forecast` untuk delete movement

### Bagian 2: Clarify GET by ID & PUT Endpoint Status
- [x] Endpoint GET by ID dinyatakan tidak didukung
- [x] Endpoint PUT dinyatakan tidak didukung
- [x] Frontend disesuaikan menjadi list + create + delete only
- [x] Keputusan dicatat di markdown ini

### Bagian 3: Client-Side Request Body Validation
- [x] `validateInventoryMovementRequest()` ditambahkan di server action
- [x] Form create tetap melakukan validasi sebelum submit
- [x] Error validasi spesifik dikembalikan ke UI

### Bagian 4: Explicit Status Code 201 Handling
- [x] `createInventoryMovement()` sekarang memeriksa status `201` secara eksplisit

### Bagian 5: Specific Status Code Error Handling
- [x] `mapInventoryMovementErrorMessage()` dibuat
- [x] `getInventoryMovements()` memakai error mapping
- [x] `createInventoryMovement()` memakai error mapping
- [x] `deleteInventoryMovement()` memakai error mapping

### Bagian 6: Safe Response JSON Parsing
- [x] `safeJsonParse()` dibuat
- [x] GET list memakai safe parsing
- [x] POST create memakai safe parsing
- [x] DELETE memakai safe parsing

### Bagian 7: Request Body Type Safety
- [x] Ditambahkan `InventoryMovementCreateInput`
- [x] Payload create pada halaman create dibentuk sesuai union type
- [x] Dokumentasi tipe requirement ditambahkan lewat JSDoc singkat di action

### Bagian 8: Handle GET by ID & PUT Decision
- [x] `getInventoryMovementById()` dihapus
- [x] `updateInventoryMovement()` dihapus
- [x] Halaman detail dihapus
- [x] Halaman update dihapus
- [x] Tombol detail/update dihapus dari list page

### Bagian 9: Type Consistency & Update Types
- [x] `gudangId` ditambahkan sebagai optional untuk tipe `MASUK/KELUAR`
- [x] `gudangAsalId` dan `gudangTujuanId` dibuat optional untuk kompatibilitas semua tipe
- [x] `InventoryMovementDetailResponse` dihapus
- [x] `InventoryMovementMutationResponse` ditambahkan
- [x] `InventoryMovementDeleteResponse` ditambahkan

### Bagian 10: UI Integration & Testing
- [x] List page masih fetch data via `getInventoryMovements()`
- [x] List page sekarang hanya menampilkan aksi `Hapus`
- [x] Delete button memakai confirm dialog
- [x] Create page tetap memakai field kondisional berdasarkan tipe mutasi
- [x] Komponen baru `MovementListClient.tsx` ditambahkan untuk state delete dan refresh lokal
- [ ] Uji runtime ke API live belum dijalankan dari workspace ini

### Bagian 11: Documentation & Cleanup
- [x] JSDoc ringkas ditambahkan pada action utama
- [x] Keputusan tentang GET by ID dan PUT didokumentasikan
- [x] Komentar singkat ditambahkan pada fix endpoint DELETE
- [x] Referensi simbol yang sudah dihapus dibersihkan
- [x] Direktori route/detail/update yang kosong dirapikan

## Perubahan Code yang Diterapkan

### `lib/actions/inventoryMovement.ts`
- Menambahkan:
  - `mapInventoryMovementErrorMessage()`
  - `safeJsonParse()`
  - `InventoryMovementCreateData`
  - `normalizeInventoryMovementInput()`
  - `validateInventoryMovementRequest()`
- Memperbarui:
  - `getInventoryMovements()`
  - `createInventoryMovement()`
  - `deleteInventoryMovement()`
- Menghapus:
  - `getInventoryMovementById()`
  - `updateInventoryMovement()`

### `types/inventoryMovement.ts`
- Menambahkan:
  - `gudangId?: Warehouse`
  - `InventoryMovementMutationResponse`
  - `InventoryMovementDeleteResponse`
  - `InventoryMovementCreateInput`
- Menghapus:
  - `InventoryMovementDetailResponse`

### `app/lacak-perpindahan-inventory/page.tsx`
- Diubah agar merender `MovementListClient` untuk list/delete state client-side.

### `app/lacak-perpindahan-inventory/MovementListClient.tsx`
- File baru untuk:
  - render statistik list
  - render kartu movement
  - delete dengan confirm dialog
  - update state lokal setelah delete berhasil
  - menampilkan gudang sesuai tipe movement (`gudangId` atau asal/tujuan transfer)

### `app/lacak-perpindahan-inventory/create/page.tsx`
- Payload create sekarang dibentuk dengan union type yang sesuai tipe mutasi.

### File/Route yang Dihapus
- `app/lacak-perpindahan-inventory/[id]/detail/page.tsx`
- `app/lacak-perpindahan-inventory/[id]/update/page.tsx`
- route workaround delete yang sementara dibuat juga dihapus kembali

## Validation Summary
- [x] Diagnostics editor bersih pada file yang disentuh:
  - `lib/actions/inventoryMovement.ts`
  - `types/inventoryMovement.ts`
  - `app/lacak-perpindahan-inventory/page.tsx`
  - `app/lacak-perpindahan-inventory/MovementListClient.tsx`
  - `app/lacak-perpindahan-inventory/create/page.tsx`
- [x] `npx @biomejs/biome check` lulus pada 5 file inventory movement yang diubah
- [x] Pencarian simbol memastikan tidak ada sisa referensi `getInventoryMovementById`, `updateInventoryMovement`, dan `InventoryMovementDetailResponse`
- [x] Struktur folder `app/lacak-perpindahan-inventory` kini hanya menyisakan `page.tsx`, `create/`, dan `MovementListClient.tsx`
- [ ] Pengujian runtime terhadap API live belum dijalankan dari environment ini

## Acceptance Criteria
- [x] DELETE endpoint bug fixed
- [x] GET by ID & PUT endpoint status clarified
- [x] Client-side validation implemented untuk tipe-specific required fields
- [x] POST status 201 di-check explicit
- [x] Error messages spesifik per status code
- [x] Response JSON parsing di-wrap try-catch
- [x] Request body type safety improved
- [x] Type definitions fixed untuk optional fields per tipe
- [x] UI reflect actual API capabilities
- [ ] Test all scenarios pass against live API
- [x] Tidak ada unused functions atau types yang tersisa untuk surface inventory movement yang aktif

## Catatan Penting
- Bug DELETE yang paling kritis sudah ditutup di level action.
- Frontend sekarang tidak lagi mengasumsikan adanya endpoint detail/update yang tidak ada di API.
- Fitur inventory movement sekarang konsisten dengan spesifikasi API: **list, create, delete**.

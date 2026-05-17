# Planning: Status Code Handling & GET by ID / PUT Endpoints untuk `/api/branch-manager/warehouse` di `/app/kelola-warehouse`

## Tujuan
Menambahkan handling status code yang spesifik untuk operasi warehouse pada halaman `/app/kelola-warehouse`, dan mengklarifikasi endpoint GET by ID dan PUT yang di-code tapi tidak ada di OpenAPI spec.

## Scope
- Entry point: `app/kelola-warehouse/page.tsx`, `app/kelola-warehouse/create/page.tsx`
- Server actions: `lib/actions/warehouse.ts`
- Types: `types/warehouse.ts`
- API target: `GET /api/branch-manager/warehouse`, `POST /api/branch-manager/warehouse`, `DELETE /api/branch-manager/warehouse/{id}`

## Endpoint Details (dari OpenAPI Spec)

### GET /api/branch-manager/warehouse (List)
- **Description**: Mengambil daftar warehouse untuk branch manager.
- **Method**: GET
- **Authentication**: Required (Bearer token)
- **Query Parameters**: None
- **Response**: 
  ```json
  {
    "success": true,
    "data": [
      {
        "_id": "680d7f6c0ac2524a877c7001",
        "nama": "Gudang Utama Jakarta",
        "kode": "GUD-JKT-01",
        "alamat": "Jl. Pergudangan No. 12, Jakarta Barat",
        "deskripsi": "Gudang pusat untuk penyimpanan material konstruksi.",
        "createdAt": "2026-04-25T10:30:00.000Z",
        "updatedAt": "2026-04-25T10:30:00.000Z"
      }
    ]
  }
  ```
- **Status Codes**: 200 (success), 401 (unauthorized), 405 (method not allowed), 500 (server error)

### POST /api/branch-manager/warehouse (Create)
- **Description**: Menambahkan warehouse baru. Field nama dan kode wajib diisi.
- **Method**: POST
- **Authentication**: Required (Bearer token)
- **Request Body** (required: nama, kode):
  ```json
  {
    "nama": "Gudang Utama Jakarta",
    "kode": "GUD-JKT-01",
    "alamat": "Jl. Pergudangan No. 12, Jakarta Barat",
    "deskripsi": "Gudang pusat untuk penyimpanan material konstruksi."
  }
  ```
- **Response**: 
  ```json
  {
    "success": true,
    "data": { ...warehouse entity... }
  }
  ```
- **Status Codes**: 201 (created), 400 (validation error), 401 (unauthorized), 405 (method not allowed)

### DELETE /api/branch-manager/warehouse/{id} (Delete)
- **Description**: Menghapus warehouse berdasarkan id.
- **Method**: DELETE
- **Authentication**: Required (Bearer token)
- **Path Parameter**: `id` (string) - Id warehouse
- **Response**: 
  ```json
  {
    "success": true,
    "message": "Warehouse deleted successfully"
  }
  ```
- **Status Codes**: 200 (success), 400 (invalid id), 401 (unauthorized), 404 (not found), 405 (method not allowed)

## ⚠️ CRITICAL Issues Ditemukan dari Audit

### Issue 1: **CRITICAL** - GET by ID & PUT Endpoints Tidak di OpenAPI Spec!
- **Status**: ✅ RESOLVED - Endpoints confirmed NON-EXISTENT
- **Lokasi**: `lib/actions/warehouse.ts` lines 62-85 (`getWarehouseById()`), lines 87-113 (`updateWarehouse()`)
- **Problem**: 
  - Kode implement `getWarehouseById()` (GET {id}) dan `updateWarehouse()` (PUT)
  - API spec **HANYA** menunjukkan: GET list, POST, DELETE
  - **GET by ID dan PUT endpoint TIDAK ADA di OpenAPI spec**
- **Decision Made**: 
  - ✅ Confirmed dengan OpenAPI spec - endpoints tidak exist
  - ✅ Removed `getWarehouseById()` function dari warehouse.ts
  - ✅ Removed `updateWarehouse()` function dari warehouse.ts
  - ✅ Removed `WarehouseDetailResponse` type dari types/warehouse.ts
  - ✅ Updated untuk list/create/delete only (no detail/edit functionality)

### Issue 2: POST Status 201 (Created) Tidak Explicitly Handled
- **Status**: ✅ FIXED
# Execution Report: `kelola-warehouse`

## Status
- Selesai di level kode untuk scope P1.
- Surface warehouse sekarang konsisten sebagai `list/create/delete only`.
- Live API verification belum dijalankan dari environment ini.

## Konfirmasi API via MCP

Kontrak API warehouse yang dipakai branch manager tetap:

### `GET /api/branch-manager/warehouse`
- Mengambil daftar warehouse.
- Tidak memerlukan query parameter.
- Status penting: `200`, `401`, `405`, `500`.

### `POST /api/branch-manager/warehouse`
- Membuat warehouse baru.
- Field wajib: `nama`, `kode`.
- Status sukses `201`.
- Error penting: `400`, `401`, `405`.

### `DELETE /api/branch-manager/warehouse/{id}`
- Menghapus warehouse berdasarkan id.
- Status sukses `200`.
- Error penting: `400`, `401`, `404`, `405`.

### Endpoint yang tidak tersedia
- `GET /api/branch-manager/warehouse/{id}` tidak ada.
- `PUT /api/branch-manager/warehouse/{id}` tidak ada.
- Karena itu UI detail dan edit memang harus dihapus, bukan diperbaiki.

## Perubahan yang Dieksekusi

### 1. Menyelaraskan action layer dengan kontrak API aktual
Files:
- `lib/actions/warehouse.ts`
- `types/warehouse.ts`

Perubahan:
- Menghapus asumsi endpoint detail dan update yang unsupported.
- Menambahkan `mapWarehouseErrorMessage()` untuk membedakan `400/401/404/405/500`.
- Menambahkan `safeJsonParse()` agar response non-JSON tidak meledakkan flow.
- Menjadikan `createWarehouse()` strict terhadap status `201`.
- Menambahkan `WarehouseDeleteResponse` dan membuang type detail yang sudah tidak relevan.

Hasil:
- Action warehouse sekarang sesuai kontrak API aktual: list, create, delete.

### 2. Mengaktifkan delete flow nyata di list page
Files:
- `app/kelola-warehouse/page.tsx`
- `app/kelola-warehouse/WarehouseListClient.tsx`

Perubahan:
- Menambahkan `WarehouseListClient.tsx` sebagai client component untuk interaksi hapus.
- Memindahkan stats, daftar card, empty state, dan feedback banner ke client component.
- Tombol hapus sekarang memanggil `deleteWarehouse(id)` secara langsung.
- Setelah delete sukses, item langsung dihapus dari state lokal dan success message ditampilkan.
- Jika session habis saat delete, user diarahkan kembali ke root.

Hasil:
- Delete flow yang sebelumnya placeholder sekarang benar-benar berjalan.
- Halaman server tidak lagi mengandung event handler client-side yang rawan invalid.

### 3. Menghapus route stale yang sudah tidak valid
Files removed:
- `app/kelola-warehouse/[id]/detail/page.tsx`
- `app/kelola-warehouse/[id]/update/page.tsx`

Perubahan:
- Menghapus dua route yang masih mengimpor `getWarehouseById()` dan `updateWarehouse()`.
- Menghapus surface detail/edit yang tidak didukung API.

Hasil:
- Tidak ada lagi import ke action yang sudah dihapus.
- Surface warehouse sekarang konsisten tanpa dead route utama.

## Keputusan Implementasi Penting

- Warehouse diperlakukan sebagai modul `list/create/delete only`, bukan CRUD penuh.
- Delete interaction dipindahkan ke client component terpisah agar state lokal, loading state, dan feedback UI tetap sederhana.
- Route detail/update dihapus total alih-alih dibiarkan redirect, karena keberadaannya sendiri sudah menyesatkan capability API.

## Validasi

- `grep` tidak lagi menemukan referensi ke `getWarehouseById`, `updateWarehouse`, atau route detail/update pada surface app yang aktif.
- `get_errors` bersih pada `lib/actions/warehouse.ts` dan `types/warehouse.ts`.
- `npx @biomejs/biome check app/kelola-warehouse/page.tsx app/kelola-warehouse/WarehouseListClient.tsx app/kelola-warehouse/create/page.tsx lib/actions/warehouse.ts types/warehouse.ts` lulus.

## Kesimpulan

- P1 selesai karena dua gap utama sudah ditutup: delete flow di UI kini nyata, dan route detail/update yang stale sudah dihapus.
- Scope warehouse sekarang selaras dengan capability API tanpa menyisakan tombol atau route palsu.
- Sisa pekerjaan untuk area ini tinggal live verification terhadap API nyata, bukan lagi penyelarasan kontrak atau stabilisasi surface.
### Bagian 4: Safe Response JSON Parsing

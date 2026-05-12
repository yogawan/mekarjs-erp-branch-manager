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
- **Lokasi**: `lib/actions/warehouse.ts` lines 62-85 (`getWarehouseById()`), lines 87-113 (`updateWarehouse()`)
- **Problem**: 
  - Kode implement `getWarehouseById()` (GET {id}) dan `updateWarehouse()` (PUT)
  - Tapi API spec **HANYA** menunjukkan: GET list, POST, DELETE
  - **GET by ID dan PUT endpoint tidak ada di OpenAPI spec**
  - API mungkin tidak support operasi ini
- **Impact**: 
  - CRITICAL: GET by ID dan PUT calls akan gagal dengan 404 atau 405
  - Halaman detail/edit warehouse mungkin tidak berfungsi
  - Type `WarehouseDetailResponse` dan update types unused/broken
- **Action Required**: URGENT - clarify dengan API owner

### Issue 2: POST Status 201 (Created) Tidak Explicitly Handled
- **Lokasi**: `lib/actions/warehouse.ts` line 45-59 (`createWarehouse()`)
- **Problem**: 
  - API spec expect status 201 untuk successful create
  - Kode hanya cek `response.ok` (yang include 201), tidak explicit check 201
- **Impact**: 
  - Tidak bisa membedakan 201 (created) vs 200 (ok tapi unexpected)

### Issue 3: Generic Error Messages Across All Status Codes
- **Lokasi**: `lib/actions/warehouse.ts` lines 29, 56, 80, 109
- **Problem**: 
  - Semua error masuk `if (!response.ok)` dengan throw generic messages:
    - "Failed to fetch warehouses" (bisa 401, 405, 500)
    - "Failed to create warehouse" (bisa 400, 401, 405)
    - "Failed to fetch warehouse details" (akan 404, 405, atau endpoint tidak exist)
    - "Failed to update warehouse" (akan 404, 405, atau endpoint tidak exist)
- **Impact**: 
  - User tidak tahu perbedaan antara unauthorized (401), not found (404), method error (405), vs server error (500)

### Issue 4: Response JSON Parsing Not Safe
- **Lokasi**: `lib/actions/warehouse.ts` lines 29-30 (`getWarehouses()`)
- **Problem**: 
  - `getWarehouses()` tidak di-wrap try-catch untuk JSON parse
  - Line 30: `return response.json();` bisa crash jika response non-JSON
  - Other functions ada try-catch di error handling (lines 54, 78, 108) tapi getWarehouses() tidak
- **Impact**: 
  - Unhandled promise rejection jika response invalid

### Issue 5: Type Mismatch & Unused Types
- **Lokasi**: `types/warehouse.ts`
- **Problem**: 
  - `WarehouseDetailResponse` defined tapi endpoint tidak exist di spec
  - No `WarehouseUpdateResponse` type (tapi updateWarehouse() function ada)
  - Type consistency issue
- **Impact**: 
  - Type safety tidak bisa di-depend pada
  - Types tidak match actual API

## Action Items

### Bagian 1: **URGENT** - Clarify GET by ID & PUT Endpoint Existence
- [ ] **Cek dengan API owner**:
  - Apakah ada endpoint GET `/api/branch-manager/warehouse/{id}` untuk fetch warehouse detail?
  - Apakah ada endpoint PUT `/api/branch-manager/warehouse/{id}` untuk update warehouse?
  - Jika tidak ada, apakah ada endpoint alternative?
- [ ] **Update OpenAPI spec** jika endpoint ada tapi belum di-spec
- [ ] Based on answer:
  - **Pilihan A (endpoints exist)**: Implement proper handlers
  - **Pilihan B (endpoints tidak exist)**: Remove functions, remove types, remove UI for detail/edit
- [ ] Document decision di planning ini

### Bagian 2: Explicit Status Code 201 Handling untuk POST
- [ ] Update `createWarehouse()` dengan explicit 201 check:
  ```typescript
  if (response.status !== 201) {
    // handle error
  }
  ```
- [ ] Or use more flexible approach:
  ```typescript
  if (!response.ok || response.status < 200 || response.status >= 300) {
    // handle error
  }
  ```
- [ ] But document that 201 expected for create

### Bagian 3: Specific Status Code Error Handling
- [ ] Buat helper function `mapWarehouseErrorMessage(status: number, errorBody?: any, context?: string): string`
- [ ] Mapping untuk setiap status code:
  - `200` (GET list): Success, return data
  - `201` (POST): Success, warehouse created
  - `200` (DELETE): Success, warehouse deleted
  - `400`: "Validasi gagal. Cek: nama (wajib), kode (wajib), alamat, deskripsi format valid?"
  - `401`: "Session Anda telah berakhir, silakan login kembali"
  - `404` (DELETE {id}): "Warehouse tidak ditemukan"
  - `405`: "Method tidak diizinkan"
  - `500`: "Kesalahan server, coba lagi nanti"
- [ ] Update setiap function untuk use helper dan throw dengan context-aware error

### Bagian 4: Safe Response JSON Parsing
- [ ] Wrap `getWarehouses()` line 30 dengan try-catch:
  ```typescript
  let data;
  try {
    data = await response.json();
  } catch (e) {
    throw new Error("Response format tidak valid dari server");
  }
  return data;
  ```
- [ ] Ensure all error parsing juga safe (try-catch untuk `await response.json()` di error handling)

### Bagian 5: Fix atau Remove GET by ID & PUT Functions
- Based on decision dari Bagian 1:

**If GET by ID & PUT endpoints exist:**
- [ ] Update OpenAPI spec documentation
- [ ] Implement proper status code handling untuk both endpoints
- [ ] Ensure types match actual response structure
- [ ] Add status code mapping untuk 404, 405 pada endpoints ini
- [ ] Update JSDoc untuk both functions

**If GET by ID & PUT endpoints tidak exist:**
- [ ] Remove `getWarehouseById()` function dari `warehouse.ts`
- [ ] Remove `updateWarehouse()` function dari `warehouse.ts`
- [ ] Remove `WarehouseDetailResponse` type dari `types/warehouse.ts`
- [ ] Remove atau disable detail/edit UI di:
  - `app/kelola-warehouse/[id]/detail/page.tsx` (if exists)
  - `app/kelola-warehouse/[id]/update/page.tsx` (if exists)
  - Detail button/link di list page
- [ ] Update JSDoc untuk clarify warehouse management: list, create, delete only

### Bagian 6: Type Consistency & Response Validation
- [ ] Validate response structure untuk setiap endpoint:
  - GET list: check `success` boolean, `data` array
  - POST create: check `success` boolean, `data` object
  - DELETE: check `success` boolean, `message` string
- [ ] Type guard function untuk validate `Warehouse` entity
- [ ] Ensure all required fields present: `_id`, `nama`, `kode`, `createdAt`, `updatedAt`

### Bagian 7: UI Integration & Testing
- [ ] Halaman `/app/kelola-warehouse` harus:
  - Fetch warehouse list via `getWarehouses()`
  - Display warehouse cards dengan nama, kode, alamat, deskripsi
  - Show "Tambah Warehouse" button → link ke create page
  - Show delete button per warehouse dengan confirm dialog
  - If GET by ID exists: show detail button → link to detail page
  - If GET by ID tidak exists: remove detail button
- [ ] Create page `/app/kelola-warehouse/create`:
  - Form dengan fields: nama, kode, alamat, deskripsi
  - Call `createWarehouse()` saat submit
  - Show loading spinner
  - On success: redirect ke list page dengan success toast
  - On error: show specific error message
- [ ] If GET by ID & PUT exist:
  - Detail page `/app/kelola-warehouse/[id]/detail` untuk read-only view
  - Update page `/app/kelola-warehouse/[id]/update` untuk edit form
- [ ] Test skenario:
  - Fetch warehouse list (200)
  - Create warehouse (201)
  - Create warehouse validation error (400)
  - Delete warehouse (200)
  - Delete warehouse not found (404)
  - Unauthorized (401)
  - Server error (500)
  - If GET by ID exists: fetch detail (200, 404)
  - If PUT exists: update warehouse (200, 400, 404)

### Bagian 8: Documentation & Cleanup
- [ ] Update JSDoc untuk semua functions di `lib/actions/warehouse.ts`
- [ ] Document endpoint status (GET by ID & PUT available atau tidak)
- [ ] Document required fields untuk create: nama, kode
- [ ] Document response structure di `types/warehouse.ts`
- [ ] Remove unused types jika endpoints tidak exist
- [ ] Catat decision tentang GET by ID & PUT endpoints

## Acceptance Criteria
- ✅ GET by ID & PUT endpoint existence clarified dengan API owner
- ✅ POST status 201 di-check explicit
- ✅ Error messages spesifik per status code (400, 401, 404, 405, 500)
- ✅ Response JSON parsing di-wrap try-catch untuk safety
- ✅ GET by ID & PUT functions handled based on endpoint availability (remove atau implement)
- ✅ Type consistency dan response validation implemented
- ✅ UI reflect actual API capabilities (remove detail/edit jika endpoints tidak ada)
- ✅ Test all scenarios pass (200, 201, 400, 401, 404, 405, 500)
- ✅ Tidak ada regresi pada other pages (inventory, sales yang pakai warehouse)
- ✅ Tidak ada unused functions atau types di codebase

## Catatan Penting

**CRITICAL DECISION PENDING**: 
GET by ID dan PUT endpoints yang di-code tidak ada di OpenAPI spec. Perlu immediate clarification dengan API owner sebelum lanjut implementation. Ini menentukan apakah warehouse management adalah list/create/delete only atau full CRUD.

# Planning: Critical Fixes & Status Code Handling untuk `/api/branch-manager/inventory-movement` di `/app/lacak-perpindahan-inventory`

## Tujuan
Memperbaiki dan mengimplementasikan proper status code handling untuk operasi inventory movement pada halaman `/app/lacak-perpindahan-inventory`, serta fix endpoint mismatch dan unsupported operations.

## Scope
- Entry point: `app/lacak-perpindahan-inventory/page.tsx`, `create/`, `[id]/detail/`, `[id]/update/`
- Server actions: `lib/actions/inventoryMovement.ts`
- Types: `types/inventoryMovement.ts`
- API target: `GET /api/branch-manager/inventory-movement`, `POST /api/branch-manager/inventory-movement`, `DELETE /api/branch-manager/inventory-movement/{id}`

## Endpoint Details (dari OpenAPI Spec)

### GET /api/branch-manager/inventory-movement (List)
- **Description**: Mengambil seluruh daftar mutasi stok. Data produk, gudang, gudang asal, dan gudang tujuan di-populate secara lengkap. Tidak mendukung filter atau pagination.
- **Method**: GET
- **Authentication**: Required (Bearer token)
- **Query Parameters**: None (no filters, no pagination)
- **Response**: Array of populated inventory movement entities
- **Status Codes**: 200 (success), 401 (unauthorized), 405 (method not allowed), 500 (server error)

### POST /api/branch-manager/inventory-movement (Create)
- **Description**: Menambahkan mutasi stok baru. produkId, tipe, dan jumlah wajib diisi. Untuk tipe MASUK/KELUAR, gudangId wajib. Untuk tipe TRANSFER, gudangAsalId dan gudangTujuanId wajib diisi.
- **Method**: POST
- **Authentication**: Required (Bearer token)
- **Request Body** (required: produkId, tipe, jumlah):
  - tipe: "MASUK" | "KELUAR" | "TRANSFER"
  - For MASUK/KELUAR: gudangId required
  - For TRANSFER: gudangAsalId and gudangTujuanId required
- **Response**: Populated inventory movement entity
- **Status Codes**: 201 (created), 400 (validation error), 401 (unauthorized), 405 (method not allowed)

### DELETE /api/branch-manager/inventory-movement/{id} (Delete)
- **Description**: Menghapus mutasi stok berdasarkan id.
- **Method**: DELETE
- **Authentication**: Required (Bearer token)
- **Path Parameter**: `id` (string)
- **Response**: `{ success: true, message: "Movement deleted successfully" }`
- **Status Codes**: 200 (success), 400 (invalid id), 401 (unauthorized), 404 (not found), 405 (method not allowed)

## 🔴 CRITICAL Issues Ditemukan dari Audit

### Issue 1: **CRITICAL BUG** - DELETE Endpoint Menggunakan Wrong Endpoint!
- **Lokasi**: `lib/actions/inventoryMovement.ts` line 138-139 (`deleteInventoryMovement()`)
- **Problem**: 
  ```typescript
  const response = await fetch(
    `${API_BASE_URL}/api/branch-manager/inventory-forecast/${id}`,  // ❌ WRONG!
  ```
  - DELETE call menggunakan `/api/branch-manager/inventory-forecast/{id}` **BUKAN** `/api/branch-manager/inventory-movement/{id}`
  - Endpoint ini **SALAH dan akan gagal** karena wrong resource endpoint
- **Impact**: 
  - CRITICAL: Delete inventory movement akan memanggil endpoint yang salah
  - Delete akan error atau delete wrong resource (inventory forecast instead of movement)
  - User tidak bisa delete inventory movement records

### Issue 2: **CRITICAL** - GET by ID & PUT Endpoints Tidak di API Spec!
- **Lokasi**: `lib/actions/inventoryMovement.ts` lines 65-86 (`getInventoryMovementById()`), lines 88-133 (`updateInventoryMovement()`)
- **Problem**: 
  - Kode implement `getInventoryMovementById()` dan `updateInventoryMovement()`
  - API spec **TIDAK** menunjukkan endpoint GET by ID atau PUT
  - Hanya: GET list, POST create, DELETE
- **Impact**: 
  - GET by ID dan PUT calls akan return 404 atau 405 (Not Found / Method Not Allowed)
  - Detail page dan update page **TIDAK BEKERJA**
  - `/app/lacak-perpindahan-inventory/[id]/detail` dan `/[id]/update` pages will error
- **Action Required**: URGENT - clarify dengan API owner atau remove these functions

### Issue 3: POST Status 201 Tidak Explicitly Handled
- **Lokasi**: `lib/actions/inventoryMovement.ts` line 51 (`createInventoryMovement()`)
- **Problem**: 
  - API spec expect status 201 untuk successful create
  - Kode hanya cek `response.ok` (yang include 201), tidak explicit check 201
- **Impact**: 
  - Tidak bisa membedakan 201 (created) vs unexpected status

### Issue 4: Request Body Validation Issue - Type Confusion
- **Lokasi**: `lib/actions/inventoryMovement.ts` lines 36-42 (`createInventoryMovement()` parameter)
- **Problem**: 
  - API require:
    - For MASUK/KELUAR: `gudangId` wajib
    - For TRANSFER: `gudangAsalId` dan `gudangTujuanId` wajib
  - Kode accept: `gudangId`, `gudangAsalId`, `gudangTujuanId` semuanya optional
  - Validation logic tidak ada di action - semua fields optional
  - Client bisa send incomplete data (e.g., TRANSFER tanpa gudang asal/tujuan)
- **Impact**: 
  - API akan reject dengan 400, tapi error message generic
  - UI tidak bisa validate tipe-specific required fields
  - User experience buruk

### Issue 5: Generic Error Messages Across All Status Codes
- **Lokasi**: `lib/actions/inventoryMovement.ts` lines 30, 57, 85, 123
- **Problem**: 
  - Semua error masuk `if (!response.ok)` dengan generic messages:
    - "Failed to fetch inventory movements" (bisa 401, 405, 500)
    - "Failed to create inventory movement" (bisa 400, 401, 405)
    - "Failed to fetch inventory movement details" (bisa 404, 405 - tapi endpoint tidak exist!)
    - "Failed to update inventory movement" (bisa 404, 405 - tapi endpoint tidak exist!)
    - "Failed to delete inventory movement" (bisa 400, 401, 404, 405 - tapi DELETE endpoint wrong!)
- **Impact**: 
  - User tidak tahu perbedaan antara unauthorized (401), not found (404), method error (405)
  - Specific validation errors (400) dari API tidak displayed

### Issue 6: Response JSON Parsing Not Safe
- **Lokasi**: `lib/actions/inventoryMovement.ts` line 30-31 (`getInventoryMovements()`)
- **Problem**: 
  - `getInventoryMovements()` tidak di-wrap try-catch untuk JSON parse
  - Line 30: `return response.json();` bisa crash jika response non-JSON
- **Impact**: 
  - Unhandled promise rejection

### Issue 7: No Validation for Movement Type-Specific Requirements
- **Lokasi**: `lib/actions/inventoryMovement.ts` (no validation)
- **Problem**: 
  - API require gudangId for MASUK/KELUAR, gudang asal/tujuan for TRANSFER
  - Code tidak validate request body sebelum send to API
  - Semua fields optional di function signature
- **Impact**: 
  - Invalid requests sent to API
  - Error handling di server-side, tapi tidak validated di client

## Action Items

### Bagian 1: **URGENT** - Fix DELETE Endpoint Bug
- [ ] Update `deleteInventoryMovement()` function line 138:
  ```typescript
  // FROM:
  `${API_BASE_URL}/api/branch-manager/inventory-forecast/${id}`,
  // TO:
  `${API_BASE_URL}/api/branch-manager/inventory-movement/${id}`,
  ```
- [ ] Test delete inventory movement functionality immediately
- [ ] Verify delete calls correct endpoint

### Bagian 2: **URGENT** - Clarify GET by ID & PUT Endpoint Status
- [ ] **Cek dengan API owner**:
  - Apakah ada endpoint GET `/api/branch-manager/inventory-movement/{id}` untuk fetch detail?
  - Apakah ada endpoint PUT `/api/branch-manager/inventory-movement/{id}` untuk update?
  - Jika tidak ada, bagaimana cara get detail atau edit movement?
- [ ] Based on answer:
  - **Pilihan A (endpoints exist)**: Update OpenAPI spec, implement proper handling
  - **Pilihan B (endpoints tidak exist)**: 
    - Remove `getInventoryMovementById()` function
    - Remove `updateInventoryMovement()` function
    - Remove detail page `/app/lacak-perpindahan-inventory/[id]/detail`
    - Remove update page `/app/lacak-perpindahan-inventory/[id]/update`
    - Make it read-only: list + create + delete only
- [ ] Document decision

### Bagian 3: Client-Side Request Body Validation
- [ ] Add validation function `validateInventoryMovementRequest()`:
  ```typescript
  function validateInventoryMovementRequest(data: {
    produkId: string;
    tipe: string;
    jumlah: number;
    gudangId?: string;
    gudangAsalId?: string;
    gudangTujuanId?: string;
  }): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!data.produkId) errors.push("produkId wajib");
    if (!data.tipe) errors.push("tipe wajib");
    if (!data.jumlah || data.jumlah <= 0) errors.push("jumlah wajib dan harus > 0");
    
    if (data.tipe === "MASUK" || data.tipe === "KELUAR") {
      if (!data.gudangId) errors.push(`gudangId wajib untuk tipe ${data.tipe}`);
    } else if (data.tipe === "TRANSFER") {
      if (!data.gudangAsalId) errors.push("gudangAsalId wajib untuk TRANSFER");
      if (!data.gudangTujuanId) errors.push("gudangTujuanId wajib untuk TRANSFER");
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
  ```
- [ ] Call validation sebelum send request di `createInventoryMovement()`
- [ ] Return specific validation errors instead of generic API error

### Bagian 4: Explicit Status Code 201 Handling
- [ ] Update `createInventoryMovement()` dengan explicit 201 check:
  ```typescript
  if (response.status !== 201) {
    // handle error
  }
  ```
- [ ] Or check both success state and status:
  ```typescript
  if (!response.ok || ![201].includes(response.status)) {
    // error
  }
  ```

### Bagian 5: Specific Status Code Error Handling
- [ ] Buat helper function `mapInventoryMovementErrorMessage(status: number, errorBody?: any, context?: string): string`
- [ ] Mapping untuk setiap status code:
  - `200` (GET list): Success
  - `201` (POST): Success, movement created
  - `200` (DELETE): Success, movement deleted
  - `400`: Parse error message dari API, detect: "produkId wajib", "gudangId wajib", "gudang asal/tujuan wajib untuk TRANSFER", atau show "Validasi gagal. Cek semua field wajib terisi sesuai tipe mutasi."
  - `401`: "Session Anda telah berakhir, silakan login kembali"
  - `404` (DELETE): "Mutasi stok tidak ditemukan"
  - `405`: "Method tidak diizinkan"
  - `500`: "Kesalahan server, coba lagi nanti"
- [ ] Update setiap function untuk use helper

### Bagian 6: Safe Response JSON Parsing
- [ ] Wrap `getInventoryMovements()` line 30 dengan try-catch:
  ```typescript
  let data;
  try {
    data = await response.json();
  } catch (e) {
    throw new Error("Response format tidak valid dari server");
  }
  return data;
  ```

### Bagian 7: Request Body Type Safety
- [ ] Update function signatures untuk clarify required fields per tipe:
  ```typescript
  export async function createInventoryMovement(data: 
    | {
        produkId: string;
        tipe: "MASUK" | "KELUAR";
        jumlah: number;
        gudangId: string;  // REQUIRED
        catatan?: string;
      }
    | {
        produkId: string;
        tipe: "TRANSFER";
        jumlah: number;
        gudangAsalId: string;  // REQUIRED
        gudangTujuanId: string;  // REQUIRED
        catatan?: string;
      }
  ) {
    // validate and send
  }
  ```
  OR simpler: just add comment/JSDoc untuk explain tipe-specific requirements

### Bagian 8: Handle GET by ID & PUT Decision
- Based on decision dari Bagian 2:

**If endpoints exist:**
- [ ] Implement proper status code handling
- [ ] Update types

**If endpoints tidak exist:**
- [ ] Remove `getInventoryMovementById()` function
- [ ] Remove `updateInventoryMovement()` function
- [ ] Remove detail & update page dari app/
- [ ] Remove detail/update UI buttons dari list page
- [ ] Make list + create + delete only
- [ ] Update JSDoc untuk clarify read-only detail view (no edit)

### Bagian 9: Type Consistency & Update Types
- [ ] Fix type definitions di `types/inventoryMovement.ts`:
  - gudangId may be null/undefined untuk TRANSFER (hanya untuk MASUK/KELUAR)
  - gudangAsalId dan gudangTujuanId may be null untuk MASUK/KELUAR
  - Response from GET list: data is fully populated with Product and Warehouse details
  - Response dari POST: data is entity (not populated in create response based on spec)
- [ ] Remove `InventoryMovementDetailResponse` jika GET by ID endpoint tidak exist
- [ ] Add JSDoc untuk explain field optionality per tipe

### Bagian 10: UI Integration & Testing
- [ ] List page `/app/lacak-perpindahan-inventory`:
  - Fetch movements via `getInventoryMovements()`
  - Display semua movements dalam table/card
  - Show: produk, tipe, jumlah, gudang (asal/tujuan untuk TRANSFER), tanggal
  - Delete button dengan confirm dialog
  - If GET by ID exists: detail button
  - If PUT exists: edit button
- [ ] Create page:
  - Form dengan tipe selector (MASUK, KELUAR, TRANSFER)
  - Conditional fields based on tipe:
    - MASUK: gudangId field show
    - KELUAR: gudangId field show
    - TRANSFER: gudangAsalId dan gudangTujuanId fields show
  - Call `createInventoryMovement()`
  - Client-side validation sebelum submit
  - Show specific validation errors
- [ ] If GET by ID exists:
  - Detail page read-only view
  - Edit page dengan form (sama seperti create)
- [ ] Test skenario:
  - Create MASUK movement (201)
  - Create KELUAR movement (201)
  - Create TRANSFER movement (201)
  - Create dengan missing gudangId (400)
  - Create TRANSFER dengan missing gudang asal/tujuan (400)
  - List movements (200)
  - Delete movement (200)
  - Delete not found (404)
  - Unauthorized (401)
  - Server error (500)

### Bagian 11: Documentation & Cleanup
- [ ] Update JSDoc untuk semua functions:
  - Explain tipe-specific field requirements
  - Document status codes
  - Document validation
- [ ] Document decision about GET by ID & PUT endpoints
- [ ] Add comments di code untuk explain DELETE endpoint bug fix
- [ ] Document populated response structure (GET list returns populated entities)

## Acceptance Criteria
- ✅ DELETE endpoint bug fixed (uses correct /inventory-movement endpoint)
- ✅ GET by ID & PUT endpoint status clarified
- ✅ Client-side validation implemented untuk tipe-specific required fields
- ✅ POST status 201 di-check explicit
- ✅ Error messages spesifik per status code (400, 401, 404, 405, 500)
- ✅ Response JSON parsing di-wrap try-catch
- ✅ Request body type safety improved (JSDoc untuk tipe requirements)
- ✅ Type definitions fixed untuk optional fields per tipe
- ✅ UI reflect actual API capabilities
- ✅ Test all scenarios pass (create/list/delete working, detail/edit removed if not supported)
- ✅ Tidak ada unused functions atau types

## Catatan Penting

**CRITICAL BUGS FOUND:**
1. DELETE uses wrong endpoint (inventory-forecast instead of inventory-movement) - FIX IMMEDIATELY
2. GET by ID & PUT not in API spec - decide if read-only atau full CRUD
3. No client-side validation untuk tipe-specific field requirements
4. Generic error messages everywhere

**Priority:**
1. Fix DELETE endpoint bug ASAP
2. Clarify GET by ID & PUT with API owner
3. Add client-side validation
4. Improve error messages

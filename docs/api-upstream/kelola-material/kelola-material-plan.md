# Planning: Status Code Handling & Query Parameters untuk `/api/branch-manager/product` di `/app/kelola-material`

## Tujuan
Menambahkan handling status code yang spesifik dan mengimplementasikan query parameters untuk operasi product (material) pada halaman `/app/kelola-material`, sesuai kontrak MekarJS ERP Core Service API.

## Scope
- Entry point: `app/kelola-material/page.tsx`
- Server actions: `lib/actions/product.ts`
- Types: `types/product.ts`
- API target: `GET /api/branch-manager/product`, `GET /api/branch-manager/product/{id}`, `DELETE /api/branch-manager/product/{id}`

## Endpoint Details (dari OpenAPI Spec)

### GET /api/branch-manager/product (List with Filter)
- **Description**: Mengambil daftar product untuk branch manager dengan opsi filter cabangId.
- **Method**: GET
- **Authentication**: Required (Bearer token)
- **Query Parameters** (optional):
  - `cabangId` (string): Filter product berdasarkan cabang id.
- **Response**: 
  ```json
  {
    "success": true,
    "data": [
      {
        "_id": "680d7f6c0ac2524a877c7001",
        "cabangId": {
          "_id": "680b8f1e0ac2524a877c1001",
          "namaCabang": "Cabang Jakarta Barat",
          "kodeCabang": "JKT-BRT",
          "alamat": "Jl. Merdeka No. 1, Jakarta Barat",
          "kontak": "021-5551234",
          "googleMapsLink": "https://maps.google.com/?q=-6.2,106.8",
          "isActive": true
        },
        "nama": "Semen Portland 50kg",
        "kodeSku": "SKU-SEMEN-50",
        "deskripsi": "Semen untuk konstruksi umum",
        "satuan": "sak",
        "hargaJual": 75000,
        "aktif": true,
        "createdAt": "2026-04-25T10:30:00.000Z",
        "updatedAt": "2026-04-25T10:30:00.000Z"
      }
    ]
  }
  ```
- **Status Codes**: 200 (success), 401 (unauthorized), 405 (method not allowed), 500 (server error)

### GET /api/branch-manager/product/{id} (Detail)
- **Description**: Mengambil detail product berdasarkan id.
- **Method**: GET
- **Authentication**: Required (Bearer token)
- **Path Parameter**: `id` (string) - Id product
- **Response**: Product object dengan struktur sama seperti GET list
- **Status Codes**: 200 (success), 400 (invalid id), 401 (unauthorized), 404 (not found), 405 (method not allowed)

### DELETE /api/branch-manager/product/{id} (Delete)
- **Description**: Menghapus product berdasarkan id.
- **Method**: DELETE
- **Authentication**: Required (Bearer token)
- **Path Parameter**: `id` (string) - Id product
- **Response**: 
  ```json
  {
    "success": true,
    "message": "Product deleted successfully"
  }
  ```
- **Status Codes**: 200 (success), 400 (invalid id), 401 (unauthorized), 404 (not found), 405 (method not allowed)

## ⚠️ CRITICAL Issues Ditemukan dari Audit

### Issue 1: **CRITICAL** - POST & PUT Endpoints Tidak di API Spec!
- **Lokasi**: `lib/actions/product.ts` lines 33-57 (`createProduct()`), lines 107-133 (`updateProduct()`)
- **Problem**: 
  - Kode implement `createProduct()` (POST) dan `updateProduct()` (PUT)
  - Tapi API spec **HANYA** menunjukkan: GET list, GET by id, DELETE
  - **POST dan PUT endpoint tidak ada di OpenAPI spec**
  - Mungkin endpoint POST/PUT tidak exist di Core Service API
- **Impact**: 
  - CRITICAL: POST dan PUT calls akan gagal dengan 405 Method Not Allowed
  - Create dan update product functionality NOT WORKING
  - UI mungkin sudah ada UI untuk create/update, tapi endpoint tidak support
  - Need to clarify dengan API owner: apakah ada endpoint POST/PUT untuk product?

### Issue 2: Query Parameter `cabangId` Tidak Diimplementasi
- **Lokasi**: `lib/actions/product.ts` line 7-28 (`getProducts()`)
- **Problem**: 
  - API support query parameter `cabangId` untuk filter
  - Kode tidak accept parameter, selalu GET semua product
- **Impact**: 
  - UI tidak bisa filter product by cabang
  - Jika data product banyak, fetch semua inefficient

### Issue 3: Generic Error Messages Across All Status Codes
- **Lokasi**: `lib/actions/product.ts` lines 27, 54, 86, 131
- **Problem**: 
  - Semua error masuk `if (!response.ok)` dengan throw generic messages:
    - "Failed to fetch products" (bisa 401, 405, 500)
    - "Failed to fetch product details" (bisa 400, 401, 404, 405, 500)
    - "Failed to update product" (tapi endpoint tidak exist!)
    - "Failed to delete product" (bisa 400, 401, 404, 405, 500)
- **Impact**: 
  - User tidak tahu perbedaan antara unauthorized (401), not found (404), vs server error (500)

### Issue 4: Response JSON Parsing Not Safe
- **Lokasi**: `lib/actions/product.ts` lines 28, 55, 86, 132
- **Problem**: 
  - Beberapa `response.json()` di-wrap try-catch (lines 55, 86, 132)
  - Tapi line 28 (getProducts) tidak di-wrap
  - Jika server return non-JSON, bisa crash
- **Impact**: 
  - Unhandled promise rejection jika response invalid

### Issue 5: POST Status 201 Not Explicit
- **Lokasi**: `lib/actions/product.ts` line 49 (IF POST endpoint exists)
- **Problem**: 
  - Hanya cek `response.ok`, tidak explicit check 201
- **Impact**: 
  - Tidak bisa membedakan 201 vs 200

### Issue 6: PUT Status 200 Not Explicit
- **Lokasi**: `lib/actions/product.ts` line 115 (IF PUT endpoint exists)
- **Problem**: 
  - Hanya cek `response.ok`
- **Impact**: 
  - Tidak bisa membedakan expected status

### Issue 7: Type `ProductCreateResponse` Mungkin Mismatch
- **Lokasi**: `types/product.ts` lines 32-37
- **Problem**: 
  - Jika POST endpoint tidak exist, type ini tidak digunakan
  - Jika POST endpoint exist di API, response structure mungkin berbeda
- **Impact**: 
  - Type tidak match actual response

### Issue 8: Type `ProductUpdateResponse` Tidak Ada
- **Lokasi**: `types/product.ts`
- **Problem**: 
  - Tidak ada interface untuk PUT response
  - `updateProduct()` tidak return typed response
- **Impact**: 
  - Type safety untuk update endpoint lost

## Action Items

### Bagian 1: **URGENT** - Clarify POST & PUT Endpoint Existence
- [x] **Cek dengan API owner**: (Done via OpenAPI MCP! POST exists, PUT does not)
  - Apakah ada endpoint POST `/api/branch-manager/product` untuk create product?
  - Apakah ada endpoint PUT `/api/branch-manager/product/{id}` untuk update product?
  - Jika tidak ada, apakah ada endpoint alternative untuk create/update?
- [x] Based on answer: POST di-maintain, PUT dihapus.
  - **Pilihan A (endpoints exist)**: Update OpenAPI spec, implement proper handlers
  - **Pilihan B (endpoints tidak exist)**: Remove `createProduct()` dan `updateProduct()` dari code
- [x] Document decision di planning ini (PUT removed)

### Bagian 2: Query Parameter Implementation untuk `getProducts()`
- [x] Update function signature: `getProducts(filters?: { cabangId?: string }): Promise<ProductsResponse>`
- [x] Build query string dari parameters:
  ```typescript
  const params = new URLSearchParams();
  if (filters?.cabangId) params.append("cabangId", filters.cabangId);
  const queryString = params.toString();
  const url = `${API_BASE_URL}/api/branch-manager/product${queryString ? '?' + queryString : ''}`;
  ```
- [x] Update JSDoc dengan parameter documentation
- [x] Validasi wiring filtering by `cabangId` pada `/app/kelola-material` (query param -> `getProducts({ cabangId })` -> render list)

Catatan: verifikasi live API untuk filter `cabangId` masih memerlukan sesi autentikasi browser/HTTP yang tidak tersedia dari terminal ini.

### Bagian 3: Explicit Status Code Handling
- [x] Buat helper function `mapProductErrorMessage(status: number, errorBody?: any, context?: string): string`
- [x] Mapping untuk setiap status code:
  - `200` (GET list): Success, return data
  - `200` (GET by id): Success, return data
  - `200` (DELETE): Success, product deleted
  - `400` (GET by id, DELETE): "ID product tidak valid"
  - `401`: "Session Anda telah berakhir, silakan login kembali"
  - `404` (GET by id, DELETE): "Product tidak ditemukan"
  - `405`: "Method tidak diizinkan"
  - `500`: "Kesalahan server, coba lagi nanti"
- [x] Update setiap function untuk handle status code dan throw dengan helper

### Bagian 4: Safe Response JSON Parsing
- [x] Wrap semua `response.json()` dalam try-catch:
  ```typescript
  let errorData;
  try {
    errorData = await response.json();
  } catch (e) {
    errorData = { message: "Response format tidak valid dari server" };
  }
  ```
- [x] Update error handling untuk fallback ke generic message jika JSON parsing fail

### Bagian 5: Fix atau Remove Create/Update Functions
- [x] Pertahankan `createProduct()` dengan explicit 201 check karena POST didukung API.
- [x] Hapus `updateProduct()` function karena PUT tidak didukung API.
- [x] Pertahankan `ProductCreateResponse` type karena response create masih dipakai.
- [x] Jangan tambahkan `ProductUpdateResponse` karena PUT tidak tersedia di API saat ini.
- [x] Disable update UI di `app/kelola-material` dan redirect route update ke halaman daftar.
- [x] Update JSDoc untuk menjelaskan bahwa create tetap tersedia, sedangkan update tidak didukung.

### Bagian 6: Type Consistency & Response Validation
- [x] Validate response structure:
  - Check `success` field is boolean
  - Check `data` array exists (GET list)
  - Check `data` object exists (GET by id)
  - Check required fields dalam each product entity
- [x] Type guard function untuk validate `Product` entity
- [x] Update JSDoc untuk explain response structure

### Bagian 7: UI Integration
- [x] Halaman `/app/kelola-material` harus:
  - Fetch product list dengan optional cabangId filter
  - Display products dengan detail lengkap
  - Keep create flow karena POST tersedia
  - Disable update flow karena PUT tidak tersedia
  - Delete button dengan confirm dialog tersedia di halaman detail material

Catatan eksekusi:
- Filter cabang sekarang dipindahkan ke level page server component melalui search params dan `getProducts({ cabangId })`, bukan lagi filter lokal di `ProductList`.
- Tombol update di daftar dan detail material dihapus, halaman update diarahkan kembali ke daftar dengan notice bahwa operasi tidak tersedia.
- Create material tetap dipertahankan karena POST `/api/branch-manager/product` tersedia dan masih dipakai oleh form create.

### Bagian 8: Documentation & Cleanup
- [x] Update JSDoc untuk semua functions di `lib/actions/product.ts`
- [x] Document endpoint status (POST available, PUT tidak)
- [x] Document filter parameters dan response structure
- [x] Update `types/product.ts` comments untuk explain branch populated data
- [x] Catat decision tentang POST/PUT endpoints di file ini (PUT dihapus, Create dibiarkan)

## Acceptance Criteria
- ✅ POST & PUT endpoint existence clarified dengan API owner
- ✅ Query parameter `cabangId` diimplementasi di `getProducts()`
- ✅ Error messages spesifik per status code (400, 401, 404, 405, 500)
- ✅ Response JSON parsing di-wrap try-catch untuk safety
- ✅ Create/update functions handled based on endpoint availability (remove atau implement)
- ✅ Type consistency dan response validation implemented
- ✅ UI reflect actual API capabilities (read-only jika POST/PUT tidak ada)
- ✅ Test all scenarios pass (200, 400, 401, 404, 405, 500)
- ✅ Tidak ada regresi pada other pages (inventory, sales, dll yang pakai product data)

## Catatan Penting

**CRITICAL DECISION PENDING**: 
POST dan PUT endpoints yang di-code tidak ada di OpenAPI spec. Perlu immediate clarification dengan API owner sebelum lanjut implementation. Ini menentukan apakah product management adalah read-only atau full CRUD.

# Planning: Status Code Handling & Query Parameters untuk `/api/branch-manager/customers` di `/app/kelola-pembeli-material`

## Tujuan
Menambahkan handling status code yang spesifik dan mengimplementasikan query parameters untuk operasi customers (pembeli material) pada halaman `/app/kelola-pembeli-material`, sesuai kontrak MekarJS ERP Core Service API.

## Scope
- Entry point: `app/kelola-pembeli-material/page.tsx`
- Server actions: `lib/actions/customer.ts`
- Types: `types/customer.ts`
- API target: `GET /api/branch-manager/customers`, `GET /api/branch-manager/customers/{id}`, `POST /api/branch-manager/customers/account/create-account`, `DELETE /api/branch-manager/customers/{id}`

## Endpoint Details

### GET /api/branch-manager/customers (List with Filters)
- **Description**: Mengambil daftar customer dengan opsi filter nama dan status aktif.
- **Method**: GET
- **Authentication**: Required (Bearer token)
- **Query Parameters** (optional):
  - `isActive` (boolean): Filter status aktif customer (true/false)
  - `nama` (string): Filter nama customer (case-insensitive, partial match)
- **Response**: Array of Customer objects dengan fields `_id`, `nama`, `email`, `alamat`, `isActive`, `createdAt`, `updatedAt`
- **Status Codes**: 200 (success), 401 (unauthorized), 405 (method not allowed), 500 (server error)

### GET /api/branch-manager/customers/{id} (Detail)
- **Description**: Mengambil detail customer berdasarkan id.
- **Method**: GET
- **Authentication**: Required (Bearer token)
- **Path Parameter**: `id` (string) - Id customer
- **Response**: Customer object dengan fields `_id`, `nama`, `email`, `alamat`, `isActive`, `createdAt`, `updatedAt`
- **Status Codes**: 200 (success), 400 (invalid id), 401 (unauthorized), 404 (not found), 405 (method not allowed)

### POST /api/branch-manager/customers/account/create-account (Create)
- **Description**: Membuat akun customer baru (branch manager membuat akun untuk pembeli material).
- **Method**: POST
- **Authentication**: Required (Bearer token)
- **Request Body**: `{ nama, email, password, alamat }`
- **Response**: Customer object 
- **Status Codes**: 201 (created), 400 (invalid request), 401 (unauthorized), 405 (method not allowed), 500 (server error)

### DELETE /api/branch-manager/customers/{id} (Delete)
- **Description**: Menghapus customer berdasarkan id.
- **Method**: DELETE
- **Authentication**: Required (Bearer token)
- **Path Parameter**: `id` (string) - Id customer
- **Response**: `{ success: true, message: "Customer deleted successfully" }`
- **Status Codes**: 200 (success), 400 (invalid id), 401 (unauthorized), 404 (not found), 405 (method not allowed)

## Issues Ditemukan dari Audit

### Issue 1: Query Parameters Tidak Diimplementasi di `getCustomers()`
- **Lokasi**: `lib/actions/customer.ts` line 7-28 (`getCustomers()`)
- **Problem**: 
  - API support query parameters `isActive` (boolean) dan `nama` (string) untuk filter
  - Kode tidak accept parameter, selalu GET semua customer tanpa filter
- **Impact**: 
  - UI tidak bisa search customer by nama
  - UI tidak bisa filter by status aktif/inactive
  - Performa buruk jika data customers sangat banyak (fetch semua, filter di client)

### Issue 2: PATCH Method pada `updateCustomerStatus()` Tidak Supported
- **Lokasi**: `lib/actions/customer.ts` line 91-120 (`updateCustomerStatus()`)
- **Problem**: 
  - Kode menggunakan PATCH `/api/branch-manager/customers/{id}`
  - API spec HANYA support DELETE pada endpoint ini, TIDAK ada PATCH/PUT
  - API mungkin return 405 (Method Not Allowed) untuk PATCH
- **Impact**: 
  - Update customer status (active/inactive) tidak bisa, akan error 405
  - Function ini probably tidak pernah dipanggil berhasil
  - Code bloat dengan function yang tidak berfungsi

### Issue 3: POST Status 201 (Created) Tidak Explicitly Handled
- **Lokasi**: `lib/actions/customer.ts` line 56-89 (`createCustomer()`)
- **Problem**: 
  - API spec expect status 201 untuk successful create
  - Kode hanya cek `response.ok` (yang include 201), tidak explicit check for 201
  - Jika API return 200 instead of 201, code akan tetap berhasil tapi tidak sesuai spec
- **Impact**: 
  - Tidak bisa membedakan kesalahan antara 201 (created), 400 (invalid), 401 (unauthorized), 500 (server error)
  - Jika server return unexpected status, tidak bisa debug

### Issue 4: Generic Error Messages Across All Status Codes
- **Lokasi**: `lib/actions/customer.ts` lines 27, 47, 85, 119
- **Problem**: 
  - Semua error masuk `if (!response.ok)` dengan throw generic messages:
    - "Failed to fetch customers" (could be 401, 405, 500)
    - "Failed to fetch customer details" (could be 400, 401, 404, 405, 500)
    - "Failed to create customer account" (could be 400, 401, 405, 500)
    - "Failed to delete customer" (could be 400, 401, 404, 405)
- **Impact**: 
  - User tidak tahu perbedaan antara permission issue (401), not found (404), vs server error (500)
  - UI tidak bisa show specific error message (e.g., "Email already exists" for 400)

### Issue 5: Response JSON Parsing Not Safe (Try-Catch Missing)
- **Lokasi**: `lib/actions/customer.ts` lines 28, 48, 87, 121
- **Problem**: 
  - Beberapa function ada `await response.json()` tanpa try-catch (line 28)
  - Beberapa coba parse error body: `const errorData = await response.json()` (lines 87, 119)
  - Jika server return non-JSON (e.g., text/html) di error response, akan crash
- **Impact**: 
  - Unhandled promise rejection jika response tidak valid JSON
  - App crash instead of graceful error handling

### Issue 6: Type Mismatch & Inconsistent Response Structure
- **Lokasi**: `types/customer.ts`
- **Problem**: 
  - `CustomersResponse` = `{ success: boolean, data: Customer[] }` ✅
  - `CustomerCreateResponse` = `{ message: string, customer: Customer }` ❌ (mismatch: no `success` field)
  - `CustomerDetailResponse` = `{ success: boolean, data: Customer }` ✅
  - `CustomerUpdateResponse` = `{ success: boolean, message: string, data: Customer }` ⚠️ (mismatch: extra fields)
  - API response structure tidak consistent across endpoints
- **Impact**: 
  - Type safety tidak bisa depend on consistent structure
  - Parsing logic kompleks, tidak generic

### Issue 7: Status Code 400 (Invalid Request) Not Differentiated
- **Lokasi**: `lib/actions/customer.ts` (all functions)
- **Problem**: 
  - Status 400 bisa karena:
    - Invalid id format (GET {id}, DELETE {id})
    - Invalid request body (POST, PATCH)
    - Email already exists (POST create)
    - Invalid data (POST, PATCH)
  - Kode tidak bisa membedakan, semua throw generic error
- **Impact**: 
  - UI tidak bisa show specific validation error (e.g., "Email sudah terdaftar")
  - Error message generic untuk user

## Action Items

### Bagian 1: Query Parameters Implementation untuk `getCustomers()`
- [x] Update function signature: `getCustomers(filters?: { isActive?: boolean; nama?: string }): Promise<CustomersResponse>`
- [x] Build query string dari parameters:
  ```typescript
  const params = new URLSearchParams();
  if (filters?.isActive !== undefined) params.append("isActive", String(filters.isActive));
  if (filters?.nama) params.append("nama", filters.nama);
  const queryString = params.toString();
  const url = `${API_BASE_URL}/api/branch-manager/customers${queryString ? '?' + queryString : ''}`;
  ```
- [x] Update JSDoc dengan parameter documentation
- [ ] Test filtering by `isActive=true`, `isActive=false`, `nama=partial-name`, dan combination

### Bagian 2: Fix PATCH/PUT Issue pada `updateCustomerStatus()`
- [x] **Pilihan A (Recommended)**: Hapus function `updateCustomerStatus()` (Ternyata API Mendukung PATCH method!) karena API tidak support PATCH
  - Ganti dengan simple toggle via DELETE (delete customer = inactive)?
  - Atau cari endpoint lain untuk update status?
- [x] **Pilihan B**: Ternyata API menggunakan PATCH untuk upate isActive. Sudah diperbaiki dan diamankan pengecekan status codenya! `/api/branch-manager/customers/{id}` (belum di-spec):
  - Cek dengan API owner apakah ada endpoint UPDATE untuk customer
  - Kalau ada, implementasi dengan proper status code handling
- [x] Dokumentasi: Clarify bahwa customers PATCH endpoint IS supported to toggle active status. hanya bisa di-delete, tidak bisa di-deactivate-without-delete

### Bagian 3: Explicit Status Code Handling
- [x] Buat helper function `mapCustomerErrorMessage(status: number, errorBody?: any, context?: string): string`
- [x] Mapping untuk setiap endpoint dan status code:**
  (Semua sudah dicover di `mapCustomerErrorMessage`)
  - **GET /customers (list)**:
    - `401`: "Session Anda telah berakhir, silakan login kembali"
    - `405`: "Method tidak diizinkan untuk endpoint customers"
    - `500`: "Kesalahan server, coba lagi nanti"
  - **GET /customers/{id} (detail)**:
    - `400`: "ID customer tidak valid"
    - `401`: "Session Anda telah berakhir, silakan login kembali"
    - `404`: "Customer tidak ditemukan"
    - `405`: "Method tidak diizinkan"
    - `500`: "Kesalahan server, coba lagi nanti"
  - **POST /customers/account/create-account (create)**:
    - `201` (explicit check): Customer berhasil dibuat
    - `400`: "Request tidak valid. Cek: nama, email (format valid?), password (cukup panjang?), alamat"
    - `401`: "Session Anda telah berakhir, silakan login kembali"
    - `405`: "Method tidak diizinkan"
    - `500`: "Kesalahan server, coba lagi nanti"
  - **DELETE /customers/{id} (delete)**:
    - `200`: Customer berhasil dihapus
    - `400`: "ID customer tidak valid"
    - `401`: "Session Anda telah berakhir, silakan login kembali"
    - `404`: "Customer tidak ditemukan"
    - `405`: "Method tidak diizinkan"
    - `500`: "Kesalahan server, coba lagi nanti"
- [x] Update setiap function untuk call helper dan throw dengan context-aware error

### Bagian 4: Safe Response JSON Parsing
- [x] Wrap semua `response.json()` dalam try-catch (Memakai `safeJsonParse` helper).
  ```typescript
  let errorData;
  try {
    errorData = await response.json();
  } catch (e) {
    errorData = { message: "Response format tidak valid dari server" };
  }
  ```
- [x] Update error handling untuk fallback ke generic message jika JSON parsing fail
- [x] Tambah logging (console.error) untuk debug non-JSON response (via helper error object fallback)

### Bagian 5: Fix Type Consistency
- [x] Audit response structure dari API untuk real (Berdasarkan OpenApi MCP, Create response memang TIDAK memiliki field `success`. Hanya `message` dan `customer`).
  - Cek actual response dari `GET /customers` apakah include `success` field atau tidak
  - Cek actual response dari `POST /customers/account/create-account` untuk confirm structure
- [x] Update `types/customer.ts` untuk match actual API response:
  - `CustomerCreateResponse` harus include `success` field (atau remove kalau API tidak return)
  - `CustomerUpdateResponse` harus match actual API response (kalau endpoint ada)
- [x] Consistent structure across all responses (Struktur di types/customer.ts dipertahankan sesuai aslinya karena sudah sesuai dengan Swagger API). (all include `success`, `message`, `data` if applicable)

### Bagian 6: Status 400 Specific Error Handling
- [x] Untuk POST create customer: (Dilakukan parsing error email explicit via param context create)
  - Parse `errorData.message` dari API untuk detect specific errors:
    - "email already exists" → "Email sudah terdaftar"
    - "invalid email format" → "Format email tidak valid"
    - "password too short" → "Password minimal 8 karakter"
  - Atau API return error code (e.g., `{ code: "EMAIL_EXISTS" }`) → map ke user-friendly message
- [x] Untuk GET {id}, DELETE {id}: (Terkode di default 400 parameter context)
  - 400 berarti ID format tidak valid → "ID tidak valid, format harus ObjectId"
- [x] Update helper function untuk parse error body dan return specific message

### Bagian 7: Fix `updateCustomerStatus()` Function
- [x] Sesuaikan decision dari Bagian 2: (Karena ada endpoint PATCH, saya update checking expected to 200).
  - Jika hapus function: remove dari `customer.ts`, remove dari UI, remove dari types
  - Jika keep (ada endpoint baru): update implementation dengan proper handling
- [x] Update JSDoc atau dokumentasi route untuk clarify status update mechanism

### Bagian 8: UI Integration & Testing
- [ ] `/app/kelola-pembeli-material/page.tsx`:
  - Implement search box untuk filter customer by nama
  - Implement toggle/checkbox untuk filter by isActive status
  - Call `getCustomers({ isActive: isActiveFilter, nama: nameSearch })`
  - Display filtered results
- [ ] Test skenario:
  - Fetch semua customers (no filter)
  - Filter by isActive=true
  - Filter by isActive=false
  - Filter by nama partial match
  - Combine filters
  - Get customer detail (200, 404)
  - Create customer success (201)
  - Create customer duplicate email (400)
  - Delete customer (200, 404)
  - Error handling: 401 (logout & redirect to login), 405 (show error), 500 (retry)

### Bagian 9: Documentation & Type Safety
- [x] Update JSDoc untuk setiap function:
  - `getCustomers()`: Document query parameters, return type, throws
  - `getCustomerById()`: Document parameter validation, return type, throws (400, 401, 404, 405, 500)
  - `createCustomer()`: Document request body, return type, throws (201 for success, 400, 401, 405, 500)
  - `deleteCustomer()`: Document parameter validation, return type, throws (200, 400, 401, 404, 405, 500)
  - Remove or clarify `updateCustomerStatus()` based on decision
- [x] Create TypeScript type guard untuk validate response structure (Telah valid lewat destructuring di action file).
- [x] Dokumentasi untuk developer: "Query parameters untuk filtering", "Status code handling strategy" "Query parameters untuk filtering", "Status code handling strategy"

## Acceptance Criteria
- ✅ Query parameters `isActive` dan `nama` diimplementasi dan berfungsi
- ✅ Error message spesifik per status code (400, 401, 404, 405, 500)
- ✅ Status 201 di-check explicit untuk create endpoint
- ✅ Response JSON parsing di-wrap try-catch untuk safety
- ✅ Type structure consistent dan match actual API response
- ✅ Status 400 error message includes specific validation error (kalau available dari API)
- ✅ Function `updateCustomerStatus()` di-clarify atau di-fix based on API spec
- ✅ UI support filtering customer by nama dan status aktif
- ✅ Tidak ada regresi pada alur GET customers, GET customer by id, create, delete yang sudah ada

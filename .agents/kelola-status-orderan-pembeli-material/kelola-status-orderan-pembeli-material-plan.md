# Planning: Order-Customer API Integration untuk `/api/branch-manager/order-customer` di `/app/kelola-status-orderan-pembeli-material`

## Tujuan
Audit dan perbaikan implementasi order-customer operations pada halaman `/app/kelola-status-orderan-pembeli-material`, sesuai kontrak MekarJS ERP Core Service API.

## Scope
- Entry point: `app/kelola-status-orderan-pembeli-material/page.tsx`
- Server actions: `lib/actions/order.ts`
- API target: `GET/PATCH /api/branch-manager/order-customer` dan `GET /api/branch-manager/order-customer/{id}`

## Endpoint Detail

### GET /api/branch-manager/order-customer (List dengan Filters & Pagination)
- **Method**: GET
- **Query Parameters** (semua optional):
  - `orderStatus` (enum): "diproses" | "sedang_loading" | "dalam_perjalanan" | "tiba_di_tujuan" | "sedang_dibongkar" | "selesai"
  - `paymentStatus` (enum): "pending" | "settlement" | "cancel" | "deny" | "expire" | "failure"
  - `customerId` (string): Filter by customer ID
  - `page` (integer, default: 1): Pagination page number
  - `limit` (integer, default: 10): Items per page
- **Response**: 
  - Array of order objects dengan customer & product data di-populate
  - Pagination info (total, page, limit, totalPages)
- **Status Codes**: 200, 401, 405, 500

### GET /api/branch-manager/order-customer/{id}
- **Method**: GET
- **Parameters**: 
  - `id` (path): MongoDB _id atau orderId (fallback search)
- **Response**: Single order object dengan customer & product di-populate
- **Status Codes**: 200, 401, 404, 405, 500

### PATCH /api/branch-manager/order-customer/{id}
- **Method**: PATCH
- **Parameters**: `id` (path, MongoDB _id atau orderId)
- **Request Body**:
  - `orderStatus` (required, enum): "diproses" | "sedang_loading" | "dalam_perjalanan" | "tiba_di_tujuan" | "sedang_dibongkar" | "selesai"
- **Response**: Updated order object
- **Status Codes**: 200, 400, 401, 404, 405, 500

## Issues Ditemukan dari Audit

### Issue 1: CRITICAL - Query Parameters Not Implemented
- **Lokasi**: `lib/actions/order.ts` line 6-26 (fungsi `getOrders`)
- **Problem**: 
  - API spec support query filters: `orderStatus`, `paymentStatus`, `customerId`, `page`, `limit`
  - Fungsi `getOrders()` tidak accept ANY parameter
  - Always fetch full list tanpa filter, tidak support pagination
  - User tidak bisa search/filter orders by status atau customer
- **Impact**: 
  - Halaman akan load SEMUA orders, potentially ribuan records
  - Performance issue kalau data besar
  - User tidak bisa find specific order dengan search

### Issue 2: Generic Error Messages
- **Lokasi**: `lib/actions/order.ts` semua fungsi
- **Problem**: Semua error masuk `if (!response.ok)` dengan throw message generic.
- **Impact**: User tidak tahu perbedaan antara:
  - 400: Invalid orderStatus enum value
  - 401: Session expired
  - 404: Order not found
  - 405: Method not allowed
  - 500: Server error

### Issue 3: Missing Response Validation
- **Lokasi**: `lib/actions/order.ts` semua fungsi
- **Problem**: `response.json()` tidak di-wrap try-catch untuk JSON parse error.
- **Impact**: Kalau server return text/html di error response, frontend bisa crash.

### Issue 4: PATCH Response Status Not Validated
- **Lokasi**: `lib/actions/order.ts` line 54-78 (fungsi `updateOrderStatus`)
- **Problem**: 
  - Spec mendefinisikan PATCH return 200 OK
  - Kode check `if (!response.ok)` generic, tidak validate kalau response status 200
  - Could silently fail kalau API return wrong status code
- **Impact**: Possible silent failure atau unexpected behavior.

### Issue 5: No Parameter Validation for Order Status
- **Lokasi**: `lib/actions/order.ts` line 54-78
- **Problem**: 
  - `orderStatus` parameter accept type union ("diproses" | "sedang_loading" | ...) yang OK
  - Tapi tidak ada runtime validation kalau user pass invalid value
  - API akan return 400, but error message tidak helpful
- **Impact**: Frontend validation missing, rely fully on backend validation.

### Issue 6: No Pagination State Management
- **Lokasi**: `lib/actions/order.ts` dan `app/kelola-status-orderan-pembeli-material/page.tsx`
- **Problem**: 
  - API support pagination dengan page & limit parameters
  - getOrders() tidak support pagination parameters
  - UI likely tidak implement pagination controls
- **Impact**: 
  - UI cannot navigate through pages
  - Always load first page (or all data if no limit)

## Action Items

### Bagian 1: Implement Query Parameters untuk GET List
- [ ] Update `getOrders()` fungsi signature:
  ```typescript
  export async function getOrders(filters?: {
      orderStatus?: string;
      paymentStatus?: string;
      customerId?: string;
      page?: number;
      limit?: number;
  }): Promise<OrdersResponse> { ... }
  ```
- [ ] Build query string dengan URLSearchParams:
  ```typescript
  const params = new URLSearchParams();
  if (filters?.orderStatus) params.append('orderStatus', filters.orderStatus);
  if (filters?.paymentStatus) params.append('paymentStatus', filters.paymentStatus);
  if (filters?.customerId) params.append('customerId', filters.customerId);
  if (filters?.page) params.append('page', filters.page.toString());
  if (filters?.limit) params.append('limit', filters.limit.toString());
  fetch(`${API_BASE_URL}/api/branch-manager/order-customer?${params.toString()}`, ...)
  ```
- [ ] Tambahkan helper function untuk build query string (reusable).

### Bagian 2: Implement Pagination UI Support
- [ ] Update UI component di `app/kelola-status-orderan-pembeli-material/page.tsx` untuk:
  - [ ] Add pagination controls (prev/next buttons atau page selector)
  - [ ] Add page state management (useState untuk current page)
  - [ ] Add limit selector (10, 20, 50 items per page)
  - [ ] Display pagination info (showing X-Y of Z)
- [ ] Call `getOrders({ page: currentPage, limit: selectedLimit })` on page change.

### Bagian 3: Implement Filter UI Support
- [ ] Add filter form di UI untuk:
  - [ ] Order status dropdown (enum values)
  - [ ] Payment status dropdown (enum values)
  - [ ] Customer search/selector field
  - [ ] Filter button
  - [ ] Reset/Clear filters button
- [ ] Store filter state pada UI
- [ ] Call `getOrders({ ...filters })` on filter apply

### Bagian 4: Status Code Specific Error Handling
- [ ] Buat helper function `mapOrderErrorMessage(status: number, errorBody?: any): string`
- [ ] Mapping untuk setiap status:
  - `400`: `errorBody.message` atau "Status order tidak valid (harus: diproses, sedang_loading, dalam_perjalanan, tiba_di_tujuan, sedang_dibongkar, atau selesai)"
  - `401`: "Session Anda telah berakhir, silakan login kembali"
  - `404`: "Order tidak ditemukan"
  - `405`: "Method tidak diizinkan"
  - `500`: "Kesalahan server, coba lagi nanti"
- [ ] Update semua fungsi untuk use helper function di error handling.

### Bagian 5: Add Response Validation dengan Try-Catch
- [ ] Wrap semua `response.json()` calls dengan try-catch:
  ```typescript
  let responseData;
  try {
      responseData = await response.json();
  } catch (parseError) {
      throw new Error("Invalid response format from server");
  }
  ```
- [ ] Apply ke semua 3 fungsi (GET list, GET by ID, PATCH).

### Bagian 6: Add Frontend Parameter Validation
- [ ] Create validator function untuk order status enum:
  ```typescript
  const VALID_ORDER_STATUSES = ['diproses', 'sedang_loading', 'dalam_perjalanan', 'tiba_di_tujuan', 'sedang_dibongkar', 'selesai'];
  function validateOrderStatus(status: string): boolean {
      return VALID_ORDER_STATUSES.includes(status);
  }
  ```
- [ ] Add validation di `updateOrderStatus()` before sending to API
- [ ] Throw clear error message kalau validation fails

### Bagian 7: Add Type Definitions untuk Query Filters
- [ ] Create type di `types/order.ts`:
  ```typescript
  export interface OrderFilters {
      orderStatus?: 'diproses' | 'sedang_loading' | 'dalam_perjalanan' | 'tiba_di_tujuan' | 'sedang_dibongkar' | 'selesai';
      paymentStatus?: 'pending' | 'settlement' | 'cancel' | 'deny' | 'expire' | 'failure';
      customerId?: string;
      page?: number;
      limit?: number;
  }
  ```
- [ ] Use type untuk type-safe filter passing.

## Acceptance Criteria
- ✅ Query parameters (orderStatus, paymentStatus, customerId) implemented dan functional
- ✅ Pagination parameters (page, limit) implemented dengan UI controls
- ✅ All error status codes (400, 401, 404, 405, 500) handled dengan pesan spesifik
- ✅ All `response.json()` calls wrapped dengan try-catch
- ✅ Frontend validation untuk orderStatus enum values
- ✅ UI pagination working (prev/next/page selector)
- ✅ UI filter form working (status, payment status, customer filters)
- ✅ Type definitions created untuk query filters

## Testing Checklist
- [ ] Test GET list tanpa filter (default page 1, limit 10)
- [ ] Test GET list dengan orderStatus filter
- [ ] Test GET list dengan paymentStatus filter
- [ ] Test GET list dengan customerId filter
- [ ] Test GET list dengan pagination (page 2, 3, etc)
- [ ] Test pagination limit (10, 20, 50 items per page)
- [ ] Test GET by ID dengan valid orderId → 200
- [ ] Test GET by ID dengan invalid id → 404
- [ ] Test PATCH update dengan valid orderStatus → 200
- [ ] Test PATCH update dengan invalid orderStatus → 400
- [ ] Test PATCH update tanpa token → 401
- [ ] Test filter dengan multiple filters combined
- [ ] Test error response JSON parsing (if server returns HTML error)
- [ ] Test UI pagination controls (click next, prev, page selector)

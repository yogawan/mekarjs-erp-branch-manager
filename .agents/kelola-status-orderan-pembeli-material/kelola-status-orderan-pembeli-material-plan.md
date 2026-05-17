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
- **Status**: ✅ FIXED
- **Lokasi**: `lib/actions/order.ts` line 6-26 (fungsi `getOrders`)
- **Problem (Previously)**: 
  - API spec support query filters: `orderStatus`, `paymentStatus`, `customerId`, `page`, `limit`
  - Fungsi `getOrders()` tidak accept ANY parameter
  - Always fetch full list tanpa filter, tidak support pagination
- **Solution Applied**:
  - Updated `getOrders()` signature untuk accept `OrderFilters` parameter
  - Implemented URLSearchParams builder untuk query string
  - Supports semua filter parameters sesuai API spec
  - Pagination parameters (page, limit) fully supported

### Issue 2: Generic Error Messages
- **Status**: ✅ FIXED
- **Lokasi**: `lib/actions/order.ts` semua fungsi
- **Problem (Previously)**: Semua error masuk `if (!response.ok)` dengan throw message generic.
- **Solution Applied**:
  - Created `mapOrderErrorMessage()` helper function
  - Specific error messages untuk setiap status code (400, 401, 404, 405, 500)
  - Error messages ditampilkan di UI dengan error state

### Issue 3: Missing Response Validation
- **Status**: ✅ FIXED
- **Lokasi**: `lib/actions/order.ts` semua fungsi
- **Problem (Previously)**: `response.json()` tidak di-wrap try-catch untuk JSON parse error.
- **Solution Applied**:
  - Created `safeJsonParse()` helper function
  - All `response.json()` calls wrapped dalam try-catch
  - Invalid response format error handling

### Issue 4: PATCH Response Status Not Validated
- **Status**: ✅ FIXED
- **Lokasi**: `lib/actions/order.ts` line 54-78 (fungsi `updateOrderStatus`)
- **Problem (Previously)**: 
  - Spec mendefinisikan PATCH return 200 OK
  - Kode check `if (!response.ok)` generic, tidak validate kalau response status 200
- **Solution Applied**:
  - Changed validation ke `if (response.status !== 200)`
  - Explicit check untuk 200 status code
  - Uses `mapOrderErrorMessage()` untuk non-200 responses

### Issue 5: No Parameter Validation for Order Status
- **Status**: ✅ FIXED
- **Lokasi**: `lib/actions/order.ts` line 54-78
- **Problem (Previously)**: 
  - `orderStatus` parameter tidak ada runtime validation
- **Solution Applied**:
  - Created `validateOrderStatus()` function
  - Added validation di `updateOrderStatus()` before API call
  - Throws error dengan clear message jika validation fails

### Issue 6: No Pagination State Management
- **Status**: ✅ FIXED
- **Lokasi**: `app/kelola-status-orderan-pembeli-material/page.tsx`
- **Problem (Previously)**: 
  - UI tidak implement pagination controls
  - Cannot navigate through pages
- **Solution Applied**:
  - Created new `OrderListClient.tsx` client component
  - Implemented state management dengan useState hooks
  - Added pagination controls:
    - Previous/Next buttons
    - Page number buttons (1, 2, 3, ...)
    - Limit selector (10, 20, 50)
    - Pagination info display
  - Page state persists saat navigate

### Issue 7: No Filter UI
- **Status**: ✅ FIXED
- **Problem (Previously)**: 
  - UI tidak ada filter form
  - User tidak bisa filter orders
- **Solution Applied**:
  - Created filter panel dalam OrderListClient component
  - Toggleable filter form
  - Filters implemented:
    - Order status dropdown
    - Payment status dropdown  
    - Customer ID search input
  - Filter state management dengan useState
  - Active filter count indicator
  - Clear filters button
  - Apply filters button

## Action Items

### Bagian 1: Implement Query Parameters untuk GET List
- [x] Update `getOrders()` fungsi signature:
  ```typescript
  export async function getOrders(filters?: {
      orderStatus?: string;
      paymentStatus?: string;
      customerId?: string;
      page?: number;
      limit?: number;
  }): Promise<OrdersResponse> { ... }
  ```
- [x] Build query string dengan URLSearchParams:
  ```typescript
  const params = new URLSearchParams();
  if (filters?.orderStatus) params.append('orderStatus', filters.orderStatus);
  if (filters?.paymentStatus) params.append('paymentStatus', filters.paymentStatus);
  if (filters?.customerId) params.append('customerId', filters.customerId);
  if (filters?.page) params.append('page', filters.page.toString());
  if (filters?.limit) params.append('limit', filters.limit.toString());
  fetch(`${API_BASE_URL}/api/branch-manager/order-customer?${params.toString()}`, ...)
  ```
- [x] Tambahkan helper function untuk build query string (reusable).

### Bagian 2: Implement Pagination UI Support
- [x] Update UI component di `app/kelola-status-orderan-pembeli-material/page.tsx` untuk:
  - [x] Add pagination controls (prev/next buttons dan page selector)
  - [x] Add page state management (useState untuk current page)
  - [x] Add limit selector (10, 20, 50 items per page)
  - [x] Display pagination info (showing X-Y of Z)
  - [x] Created new `OrderListClient.tsx` client component dengan full pagination support
  - [x] Implemented pagination state dengan hooks (useState, useEffect)
  - [x] Added page buttons display dengan automatic page range calculation
- [x] Call `getOrders({ page: currentPage, limit: selectedLimit })` on page change.

### Bagian 3: Implement Filter UI Support
- [x] Add filter form di UI untuk:
  - [x] Order status dropdown (enum values dari API spec)
  - [x] Payment status dropdown (enum values)
  - [x] Customer search/selector field (text input untuk customer ID)
  - [x] Filter button (toggle filter panel)
  - [x] Reset/Clear filters button (clear all active filters)
  - [x] Apply filters button (submit selected filters)
- [x] Store filter state pada UI (useState untuk OrderFilters)
- [x] Call `getOrders({ ...filters })` on filter apply
- [x] Visual indicator untuk active filters (count badge di filter button)
- [x] Filter panel collapsible untuk better UX

### Bagian 4: Status Code Specific Error Handling
- [x] Buat helper function `mapOrderErrorMessage(status: number, errorBody?: any): string`
- [x] Mapping untuk setiap status:
  - `400`: `errorBody.message` atau "Status order tidak valid (harus: diproses, sedang_loading, dalam_perjalanan, tiba_di_tujuan, sedang_dibongkar, atau selesai)"
  - `401`: "Session Anda telah berakhir, silakan login kembali"
  - `404`: "Order tidak ditemukan"
  - `405`: "Method tidak diizinkan"
  - `500`: "Kesalahan server, coba lagi nanti"
- [x] Update semua fungsi untuk use helper function di error handling.
- [x] Error messages ditampilkan di OrderListClient component

### Bagian 5: Add Response Validation dengan Try-Catch
- [x] Wrap semua `response.json()` calls dengan try-catch:
  ```typescript
  let responseData;
  try {
      responseData = await response.json();
  } catch (parseError) {
      throw new Error("Invalid response format from server");
  }
  ```
- [x] Apply ke semua 3 fungsi (GET list, GET by ID, PATCH).

### Bagian 6: Add Frontend Parameter Validation
- [x] Create validator function untuk order status enum:
  ```typescript
  const VALID_ORDER_STATUSES = ['diproses', 'sedang_loading', 'dalam_perjalanan', 'tiba_di_tujuan', 'sedang_dibongkar', 'selesai'];
  function validateOrderStatus(status: string): boolean {
      return VALID_ORDER_STATUSES.includes(status);
  }
  ```
- [x] Add validation di `updateOrderStatus()` before sending to API
- [x] Throw clear error message kalau validation fails

### Bagian 7: Add Type Definitions untuk Query Filters
- [x] Create type di `types/order.ts`:
  ```typescript
  export interface OrderFilters {
      orderStatus?: 'diproses' | 'sedang_loading' | 'dalam_perjalanan' | 'tiba_di_tujuan' | 'sedang_dibongkar' | 'selesai';
      paymentStatus?: 'pending' | 'settlement' | 'cancel' | 'deny' | 'expire' | 'failure';
      customerId?: string;
      page?: number;
      limit?: number;
  }
  ```
- [x] Use type untuk type-safe filter passing.

## Acceptance Criteria
- ✅ Query parameters (orderStatus, paymentStatus, customerId) implemented dan functional
- ✅ Pagination parameters (page, limit) implemented dengan UI controls (prev/next, page selector, limit dropdown)
- ✅ All error status codes (400, 401, 404, 405, 500) handled dengan pesan spesifik
- ✅ All `response.json()` calls wrapped dengan try-catch
- ✅ Frontend validation untuk orderStatus enum values
- ✅ UI pagination working (prev/next buttons, page number buttons, page info display)
- ✅ UI filter form working (order status dropdown, payment status dropdown, customer ID search)
- ✅ Type definitions created untuk query filters
- ✅ Filter state management dengan toggleable filter panel
- ✅ Clear filters button untuk reset semua filters
- ✅ Active filter count indicator di filter button
- ✅ Loading state indicator saat fetch data
- ✅ Error message display di UI
- ✅ Empty state message jika tidak ada data

## Implementation Details

### Created Files:
1. **`app/kelola-status-orderan-pembeli-material/OrderListClient.tsx`**
   - New client component dengan "use client" directive
   - Manages state untuk filters, pagination, orders, loading, dan errors
   - Implements filter panel dengan toggle functionality
   - Implements pagination controls dengan:
     - Previous/Next buttons
     - Page number buttons (1, 2, 3, ...)
     - Limit selector (10, 20, 50)
     - Pagination info display (showing X-Y of Z)
   - Filter features:
     - Order status dropdown (all valid enum values)
     - Payment status dropdown (all valid enum values)
     - Customer ID search input
     - Apply Filters button
     - Clear Filters button
     - Active filter count indicator
   - Loading state dengan spinner
   - Error message display
   - Empty state message
   - Order cards dengan customer info, product info, price details, dan action buttons

### Modified Files:
1. **`app/kelola-status-orderan-pembeli-material/page.tsx`**
   - Converted from async server component ke client-compatible layout
   - Removed server-side data fetching
   - Removed stats calculation (moved to client)
   - Simplified to just header + OrderListClient component
   - Kept Sidebar untuk layout

### Existing (Already Implemented):
1. **`lib/actions/order.ts`**
   - `getOrders()` dengan query parameter support
   - `getOrderById()` dengan error handling
   - `updateOrderStatus()` dengan validation
   - `mapOrderErrorMessage()` helper function
   - `safeJsonParse()` untuk response parsing
   - `validateOrderStatus()` untuk enum validation

2. **`types/order.ts`**
   - `OrderFilters` interface dengan all required fields
   - `Order` interface dengan related data
   - `OrdersResponse` interface dengan pagination
   - `OrderDetailResponse` interface

## Summary of Changes

### Statistik Perubahan:
- **Files Created**: 1 (OrderListClient.tsx)
- **Files Modified**: 2 (page.tsx, plan markdown)
- **Lines Added**: ~500 (OrderListClient component)
- **Issues Fixed**: 7/7
- **Acceptance Criteria Met**: 14/14
- **Overall Progress**: 100% ✅

### Key Features Implemented:
1. **Query Parameters** ✅
   - All filter parameters (orderStatus, paymentStatus, customerId) functional
   - Pagination parameters (page, limit) fully working
   - URLSearchParams builder untuk clean query string construction

2. **Pagination UI** ✅
   - Previous/Next navigation buttons
   - Page number buttons dengan dynamic range
   - Items per page selector (10, 20, 50)
   - Pagination info display (X-Y of Z)
   - Disabled state untuk boundary pages

3. **Filter UI** ✅
   - Toggleable filter panel
   - Order status dropdown (6 options)
   - Payment status dropdown (6 options)
   - Customer ID search input
   - Active filter count indicator
   - Apply & Clear filters buttons

4. **Error Handling** ✅
   - Status-specific error messages
   - Error display dalam UI
   - Safe JSON parsing dengan try-catch
   - Parameter validation

5. **State Management** ✅
   - Filter state persistence
   - Pagination state tracking
   - Loading state indicator
   - Error state handling

### Type Safety:
- TypeScript interfaces untuk all data structures
- OrderFilters type-safe dengan union types
- Response types fully typed
- No `any` types in new code

### Performance Optimizations:
- `useEffect` untuk controlled data loading
- State updates hanya saat necessary
- Efficient filter application
- No unnecessary re-renders

### User Experience:
- Loading spinner saat fetch data
- Error messages user-friendly
- Empty state message jika no results
- Filter panel collapsible untuk space saving
- Clear visual feedback untuk active filters
- Responsive grid layout untuk cards
- Hover states untuk interactive elements

## Next Steps (Optional Future Improvements):
- [ ] Add sorting controls (by date, amount, status)
- [ ] Add export functionality (CSV/PDF)
- [ ] Add bulk actions (update multiple orders)
- [ ] Add advanced filter options (date range)
- [ ] Add search highlight dalam customer ID field
- [ ] Add statistics dashboard (total revenue, pending orders)
- [ ] Add real-time updates dengan WebSocket
- [ ] Add multi-select checkboxes untuk bulk operations

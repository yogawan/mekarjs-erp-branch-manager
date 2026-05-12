# Planning: Full Integration untuk `/api/branch-manager/employee-attendance` di `/app/kelola-karyawan/presensi`

## Tujuan
Mengintegrasikan endpoint `/api/branch-manager/employee-attendance` (GET list, POST create, DELETE) ke dalam halaman `/app/kelola-karyawan/presensi` dengan proper status code handling, query parameters, dan pagination.

## Scope
- Entry point: `app/kelola-karyawan/presensi/page.tsx`
- Server actions: **BELUM ADA - PERLU DIBUAT** `lib/actions/employeeAttendance.ts` (NEW FILE)
- Types: **BELUM ADA - PERLU DIBUAT** `types/employeeAttendance.ts` (NEW FILE)
- API target: 
  - `GET /api/branch-manager/employee-attendance` (list with filters & pagination)
  - `POST /api/branch-manager/employee-attendance` (create attendance)
  - `DELETE /api/branch-manager/employee-attendance/{id}` (delete attendance)

## Endpoint Details

### GET /api/branch-manager/employee-attendance (List with Filters & Pagination)
- **Description**: Mengambil daftar absensi karyawan dengan filter cabangId, employeeId, rentang tanggal, status, dan pagination.
- **Method**: GET
- **Authentication**: Required (Bearer token)
- **Query Parameters** (all optional):
  - `cabangId` (string): Filter berdasarkan ID cabang. Harus sesuai dengan cabang Branch Manager.
  - `employeeId` (string): Filter berdasarkan ID karyawan.
  - `tanggalMulai` (ISO 8601 datetime): Tanggal awal filter. Dinormalisasi ke UTC midnight.
  - `tanggalSelesai` (ISO 8601 datetime): Tanggal akhir filter. Dinormalisasi ke UTC midnight.
  - `status` (enum): Filter berdasarkan status kehadiran. Values: `HADIR`, `TELAT`, `IZIN`, `SAKIT`, `ALPHA`, `LIBUR`
  - `page` (number): Nomor halaman (mulai dari 1). Default: 1.
  - `limit` (number): Jumlah item per halaman (maks 100). Default: 10.
- **Response**: 
  ```json
  {
    "success": true,
    "data": [
      {
        "_id": "6810a1b2c3d4e5f6a7b8c9d0",
        "cabangId": { "_id", "namaCabang", "kodeCabang" },
        "employeeId": { "_id", "nama", "email", "status", "cabangId" },
        "tanggal": "2026-04-27T00:00:00.000Z",
        "hari": "SENIN",
        "status": "HADIR",
        "checkInAt": "2026-04-27T08:00:00.000Z",
        "checkOutAt": "2026-04-27T17:00:00.000Z",
        "jamKerjaMulai": "08:00",
        "jamKerjaSelesai": "17:00",
        "durasiMenit": 480,
        "catatan": "Tepat waktu",
        "dibuatOleh": "680b8f1e0ac2524a877c1099",
        "updatedBy": "680b8f1e0ac2524a877c1099",
        "createdAt": "2026-04-27T08:05:00.000Z",
        "updatedAt": "2026-04-27T08:05:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "totalPages": 5
    }
  }
  ```
- **Status Codes**: 200 (success), 400 (validation error), 401 (unauthorized), 403 (cabang access denied), 405 (method not allowed), 500 (server error)

### POST /api/branch-manager/employee-attendance (Create)
- **Description**: Membuat catatan absensi baru untuk karyawan. Tanggal tidak boleh hari Minggu (libur). Status LIBUR tidak boleh diinput manual. Karyawan harus aktif dan milik cabang yang sama. Duplikasi absensi untuk karyawan dan tanggal yang sama akan ditolak (HTTP 409).
- **Method**: POST
- **Authentication**: Required (Bearer token)
- **Request Body** (required fields: cabangId, employeeId, tanggal, status):
  ```json
  {
    "cabangId": "680b8f1e0ac2524a877c1001",
    "employeeId": "680c4c760ac2524a877c4101",
    "tanggal": "2026-04-27T00:00:00.000Z",
    "status": "HADIR",
    "checkInAt": "2026-04-27T08:00:00.000Z",
    "checkOutAt": "2026-04-27T17:00:00.000Z",
    "jamKerjaMulai": "08:00",
    "jamKerjaSelesai": "17:00",
    "durasiMenit": 480,
    "catatan": "Tepat waktu"
  }
  ```
- **Response**: 
  ```json
  {
    "success": true,
    "data": { ...attendance entity... }
  }
  ```
- **Status Codes**: 201 (created), 400 (validation error - tanggal Minggu, karyawan nonaktif, status LIBUR, field tidak valid), 401 (unauthorized), 403 (cabang access denied), 404 (karyawan tidak ditemukan), 405 (method not allowed), 409 (duplikasi attendance), 500 (server error)

### DELETE /api/branch-manager/employee-attendance/{id} (Delete)
- **Description**: Menghapus data absensi berdasarkan id. Data harus milik cabang Branch Manager yang sedang login.
- **Method**: DELETE
- **Authentication**: Required (Bearer token)
- **Path Parameter**: `id` (string) - ID absensi karyawan
- **Response**: 
  ```json
  {
    "success": true,
    "message": "Absensi berhasil dihapus"
  }
  ```
- **Status Codes**: 200 (success), 400 (invalid id), 401 (unauthorized), 403 (cabang access denied), 404 (attendance not found), 405 (method not allowed), 500 (server error)

## Issues Ditemukan dari Audit

### Issue 1: **CRITICAL** - No Server Action File for Employee Attendance
- **Lokasi**: `lib/actions/` - FILE TIDAK ADA
- **Problem**: 
  - API endpoint `/api/branch-manager/employee-attendance` sudah ada di Core Service API
  - Tapi tidak ada server action file untuk handle GET, POST, DELETE
  - Presensi page masih manual manage state tanpa connect ke API
- **Impact**: 
  - Attendance data tidak tersimpan ke database
  - Setiap refresh page, data attendance hilang
  - Multi-user tidak bisa collaborate (tidak ada sync)

### Issue 2: **CRITICAL** - No Types File for Employee Attendance
- **Lokasi**: `types/` - FILE TIDAK ADA
- **Problem**: 
  - Tidak ada TypeScript types untuk employee attendance
  - Presensi page pakai `any` type untuk parse response
  - Response structure tidak validated
- **Impact**: 
  - No type safety untuk attendance data
  - Refactoring jadi sulit dan rawan error
  - IDE autocomplete tidak bekerja untuk attendance fields

### Issue 3: **CRITICAL** - Presensi Page Not Connected to API
- **Lokasi**: `app/kelola-karyawan/presensi/page.tsx` lines 36-55
- **Problem**: 
  - Page hanya fetch employees (GET `/api/branch-manager/employee`)
  - Tidak fetch existing attendance records (GET `/api/branch-manager/employee-attendance`)
  - Tidak save attendance ke API saat user input (POST)
  - Tidak bisa delete attendance record
  - Attendance state management hanya di local state, tidak persistent
- **Impact**: 
  - Attendance data hilang saat refresh
  - User input tidak tersimpan
  - Halaman presensi tidak functional

### Issue 4: Query Parameters Not Implemented
- **Lokasi**: Server actions BELUM DIBUAT
- **Problem**: 
  - API support filter: `cabangId`, `employeeId`, `tanggalMulai`, `tanggalSelesai`, `status`, `page`, `limit`
  - Kode akan dibuat tanpa parameter support
- **Impact**: 
  - UI tidak bisa filter attendance by tanggal range
  - UI tidak bisa filter by employee
  - UI tidak bisa filter by status
  - Pagination tidak bisa diimplementasi
  - Performa buruk jika attendance data sangat banyak

### Issue 5: Status Code 201 for Create Not Explicit
- **Lokasi**: Server action POST (BELUM DIBUAT)
- **Problem**: 
  - API spec expect status 201 untuk successful create
  - Akan hanya cek `response.ok` tanpa explicit check 201
- **Impact**: 
  - Tidak bisa membedakan 201 (created) vs 200 (ok tapi unexpected)

### Issue 6: Status Code 409 (Conflict) for Duplicate Attendance Not Handled
- **Lokasi**: Server action POST (BELUM DIBUAT)
- **Problem**: 
  - API return 409 jika attendance untuk karyawan + tanggal yang sama sudah ada
  - Kode tidak akan handle 409 specially
- **Impact**: 
  - User tidak tahu bahwa attendance sudah ada untuk tanggal tersebut
  - UI tidak bisa show "Attendance untuk tanggal ini sudah ada" message

### Issue 7: Status Code 403 (Forbidden) for Branch Access Not Handled
- **Lokasi**: Server actions (BELUM DIBUAT)
- **Problem**: 
  - API return 403 jika user mencoba access attendance dari cabang lain
  - Kode tidak akan handle 403 special case
- **Impact**: 
  - Generic error message, user tidak tahu access denied

### Issue 8: Status Code 400 - Multiple Possible Validation Errors
- **Lokasi**: Server actions (BELUM DIBUAT)
- **Problem**: 
  - 400 bisa berarti:
    - Tanggal adalah hari Minggu (libur)
    - Karyawan tidak aktif
    - Status LIBUR diinput manual (tidak boleh)
    - Field tidak valid (e.g., checkOutAt lebih awal dari checkInAt)
  - Kode tidak akan membedakan error reasons
- **Impact**: 
  - User tidak tahu apa kesalahan validasinya
  - UI tidak bisa show specific error message

### Issue 9: No Response JSON Parsing Safety
- **Lokasi**: Server actions (BELUM DIBUAT)
- **Problem**: 
  - `response.json()` harus di-wrap try-catch
  - Jika server return non-JSON di error response, bisa crash
- **Impact**: 
  - Unhandled promise rejection

### Issue 10: Pagination Not Implemented in UI
- **Lokasi**: `app/kelola-karyawan/presensi/page.tsx`
- **Problem**: 
  - API support pagination (page, limit, totalPages)
  - UI tidak ada pagination UI (next/prev buttons, page numbers)
  - Default limit 10, jika attendance > 10 tidak bisa akses lainnya
- **Impact**: 
  - Hanya bisa lihat 10 attendance records
  - Tidak bisa browse attendance yang lebih lama

## Action Items

### Bagian 1: Create Types File untuk Employee Attendance
- [ ] Buat file baru: `types/employeeAttendance.ts`
- [ ] Define interfaces:
  ```typescript
  export interface EmployeeAttendanceEntity {
    _id: string;
    cabangId: BranchSummary;
    employeeId: EmployeeSummary;
    tanggal: string;
    hari: "SENIN" | "SELASA" | "RABU" | "KAMIS" | "JUMAT" | "SABTU" | "MINGGU";
    status: "HADIR" | "TELAT" | "IZIN" | "SAKIT" | "ALPHA" | "LIBUR";
    checkInAt?: string;
    checkOutAt?: string;
    jamKerjaMulai: string;
    jamKerjaSelesai: string;
    durasiMenit: number;
    catatan?: string;
    dibuatOleh: string;
    updatedBy?: string;
    createdAt: string;
    updatedAt: string;
  }
  export interface EmployeeAttendanceListResponse {
    success: boolean;
    data: EmployeeAttendanceEntity[];
    pagination: Pagination;
  }
  export interface EmployeeAttendanceMutationResponse {
    success: boolean;
    data: EmployeeAttendanceEntity;
  }
  export interface EmployeeAttendanceDeleteResponse {
    success: boolean;
    message: string;
  }
  ```

### Bagian 2: Create Server Actions File untuk Employee Attendance
- [ ] Buat file baru: `lib/actions/employeeAttendance.ts`
- [ ] Implement function `getEmployeeAttendances(filters?: GetAttendanceFilters)`:
  - Parameter: `{ cabangId?, employeeId?, tanggalMulai?, tanggalSelesai?, status?, page?, limit? }`
  - Build query string dari parameters
  - Fetch GET `/api/branch-manager/employee-attendance?...`
  - Include authorization header
  - Return `EmployeeAttendanceListResponse`
  - JSDoc dengan documentation untuk setiap parameter
- [ ] Implement function `getEmployeeAttendanceById(id: string)`:
  - Tidak ada di API spec, tapi mungkin berguna untuk future
  - Atau skip jika tidak perlu (just read entity dari list)
- [ ] Implement function `createEmployeeAttendance(data: CreateAttendanceRequest)`:
  - Parameter: `{ cabangId, employeeId, tanggal, status, checkInAt?, checkOutAt?, jamKerjaMulai?, jamKerjaSelesai?, durasiMenit?, catatan? }`
  - POST `/api/branch-manager/employee-attendance`
  - Return `EmployeeAttendanceMutationResponse`
  - Status 201 di-check explicit
  - JSDoc dengan documentation
- [ ] Implement function `deleteEmployeeAttendance(id: string)`:
  - DELETE `/api/branch-manager/employee-attendance/{id}`
  - Return `EmployeeAttendanceDeleteResponse`
  - JSDoc dengan documentation
- [ ] Status code specific error handling untuk setiap function:
  - 201 (create success) - explicit check
  - 400 (validation error) - parse error message, try detect specific validation error (Sunday, inactive employee, LIBUR status, etc)
  - 401 (unauthorized) - "Session Anda telah berakhir, silakan login kembali"
  - 403 (forbidden/cabang access) - "Akses cabang tidak diizinkan"
  - 404 (not found) - "Data absensi / karyawan tidak ditemukan"
  - 405 (method not allowed) - "Method tidak diizinkan"
  - 409 (conflict/duplicate) - "Absensi untuk karyawan dan tanggal ini sudah ada"
  - 500 (server error) - "Kesalahan server, coba lagi nanti"

### Bagian 3: Response JSON Parsing Safety
- [ ] Wrap setiap `response.json()` dalam try-catch:
  ```typescript
  let errorData;
  try {
    errorData = await response.json();
  } catch (e) {
    errorData = { message: "Response format tidak valid dari server" };
  }
  ```
- [ ] Throw error dengan context-aware message

### Bagian 4: Helper Function untuk Status Code Error Mapping
- [ ] Buat helper function `mapAttendanceErrorMessage(status: number, errorBody?: any, context?: string): string`
- [ ] Map setiap status code ke user-friendly message
- [ ] Parse error body untuk extract specific validation messages jika available
- [ ] Use helper di semua server actions

### Bagian 5: Update Presensi Page untuk Connect ke API
- [ ] Import new functions dari `lib/actions/employeeAttendance`
- [ ] Update `useEffect` untuk fetch existing attendance records:
  - `getEmployeeAttendances({ page: 1, limit: 100 })` (atau sesuai selected date range)
  - Merge dengan employees data (join by employeeId)
  - Set initial state dengan attendance dari API
- [ ] Update state management:
  - `selectedDate` untuk filter tanggal (sudah ada)
  - `page` state untuk pagination
  - `loading` state (sudah ada)
  - `error` state untuk error message display
  - `isSubmitting` state untuk prevent double submit
- [ ] Update `handleAttendanceChange` untuk:
  - Tidak hanya update local state
  - Call `createEmployeeAttendance()` untuk save ke API
  - Show loading spinner while submitting
  - Show error message jika gagal
  - Confirm success message
- [ ] Implement delete attendance button:
  - Show delete button untuk setiap attendance record
  - Confirm dialog sebelum delete
  - Call `deleteEmployeeAttendance(id)`
  - Remove dari state atau re-fetch
- [ ] Implement pagination UI:
  - Show page number, limit option
  - Previous / Next buttons
  - Total records info
  - Call `getEmployeeAttendances({ page: newPage, limit })`
- [ ] Implement date filter:
  - Calendar date range picker untuk tanggalMulai, tanggalSelesai
  - Call `getEmployeeAttendances({ tanggalMulai, tanggalSelesai })`
  - Auto-refresh when date range changes
- [ ] Implement status filter (optional):
  - Dropdown untuk filter by status (HADIR, TELAT, IZIN, SAKIT, ALPHA)
  - Call `getEmployeeAttendances({ status })`

### Bagian 6: Error Handling & User Feedback
- [ ] Display error message untuk:
  - 400 (validation) - show specific error
  - 401 (unauthorized) - redirect ke login
  - 403 (forbidden) - show permission denied message
  - 404 (not found) - show not found message
  - 409 (duplicate) - show attendance sudah ada message
  - 500 (server error) - show retry message
- [ ] Show success message untuk:
  - Create attendance: "Absensi berhasil ditambahkan"
  - Delete attendance: "Absensi berhasil dihapus"
- [ ] Loading states:
  - Show skeleton / spinner while fetching
  - Disable buttons while submitting
  - Show "Menyimpan..." during create/delete

### Bagian 7: Type Safety & Response Validation
- [ ] Validate response structure:
  - Check `success` field is boolean
  - Check `data` array exists (GET list)
  - Check `data.pagination` exists (GET list)
  - Check required fields dalam each attendance entity
- [ ] Type guard function untuk validate `EmployeeAttendanceEntity`
- [ ] Use TypeScript strict mode untuk catch type errors

### Bagian 8: Testing & Validation
- [ ] Test skenario:
  - Fetch attendance list (200)
  - Fetch dengan filters (cabangId, employeeId, date range, status)
  - Fetch dengan pagination (page, limit)
  - Create attendance (201)
  - Create attendance duplicate (409)
  - Create attendance on Sunday (400)
  - Create attendance dengan inactive employee (400)
  - Create attendance dengan status LIBUR (400)
  - Delete attendance (200)
  - Delete attendance not found (404)
  - Unauthorized (401)
  - Forbidden branch (403)
  - Server error (500)
- [ ] Manual test di UI:
  - Select date and attendance status
  - Save attendance
  - Verify data saved
  - Refresh page, data should persist
  - Delete attendance
  - Pagination works
  - Filters work
  - Error messages display correctly

### Bagian 9: Documentation & Cleanup
- [ ] Update JSDoc untuk semua functions di `lib/actions/employeeAttendance.ts`
- [ ] Update presensi page comments untuk explain API integration
- [ ] Remove atau update old attendance state management comments
- [ ] Document API contract di `types/employeeAttendance.ts`
- [ ] Document filter parameters dan pagination strategy

## Acceptance Criteria
- ✅ `types/employeeAttendance.ts` file created dengan all interfaces
- ✅ `lib/actions/employeeAttendance.ts` file created dengan getEmployeeAttendances, createEmployeeAttendance, deleteEmployeeAttendance functions
- ✅ Query parameters (`cabangId`, `employeeId`, `tanggalMulai`, `tanggalSelesai`, `status`, `page`, `limit`) diimplementasi
- ✅ Status 201 di-check explicit untuk create
- ✅ Status 409 (conflict/duplicate) di-handle khusus dengan user-friendly message
- ✅ Status 403 (forbidden) di-handle khusus dengan permission denied message
- ✅ Status 400 specific validation errors di-parse dan ditampilkan (Sunday, inactive employee, LIBUR status, etc)
- ✅ Response JSON parsing di-wrap try-catch
- ✅ Presensi page connected ke API dan bisa CRUD attendance
- ✅ Pagination implemented di UI (page, limit, total)
- ✅ Date range filter implemented
- ✅ Status filter implemented
- ✅ Error messages display user-friendly, not generic
- ✅ Loading states (spinner, button disable) implemented
- ✅ Success messages display untuk create/delete
- ✅ Manual test all scenarios pass (200, 201, 400, 401, 403, 404, 409, 500)
- ✅ Tidak ada regresi pada other pages (employees page, etc)

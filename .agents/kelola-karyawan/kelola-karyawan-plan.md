# Planning: Employee API Integration untuk `/api/branch-manager/employee` di `/app/kelola-karyawan`

## Tujuan
Audit dan perbaikan implementasi employee operations pada halaman `/app/kelola-karyawan`, sesuai kontrat MekarJS ERP Core Service API.

## Scope
- Entry point: `app/kelola-karyawan/page.tsx`
- Server actions: `lib/actions/employee.ts`
- API target: `GET /api/branch-manager/employee` dan `GET /api/branch-manager/employee/{id}`
- Related: `app/kelola-karyawan/presensi/` sudah ada di planning doc terpisah

## Endpoint Detail (Berdasarkan API Spec)

### GET /api/branch-manager/employee
- **Method**: GET
- **Query Parameters**:
  - `cabangId` (optional): Filter by branch ID
- **Response**: Array of employee objects dengan cabang data di-populate
- **Status Codes**: 200, 401, 405, 500
- **NOTE**: Spec HANYA support: GET list, GET by ID, DELETE

### GET /api/branch-manager/employee/{id}
- **Method**: GET
- **Parameters**: `id` (path, MongoDB _id)
- **Response**: Single employee object
- **Status Codes**: 200, 401, 404, 405, 500

### DELETE /api/branch-manager/employee/{id}
- **Method**: DELETE
- **Parameters**: `id` (path, MongoDB _id)
- **Response**: Success message
- **Status Codes**: 200, 400, 401, 404, 405

## Issues Ditemukan dari Audit

### Issue 1: CRITICAL - Functions NOT in API Spec
- **Lokasi**: `lib/actions/employee.ts` line 27-50 (fungsi `createEmployee`) dan line 91-118 (fungsi `updateEmployee`)
- **Problem**: 
  - Fungsi `createEmployee()` implement POST method ke `/api/branch-manager/employee`
  - Fungsi `updateEmployee()` implement PUT method ke `/api/branch-manager/employee/{id}`
  - API spec HANYA support: GET list, GET by ID, DELETE
  - Tidak ada POST atau PUT dalam OpenAPI spec
  - Fungsi ini tidak akan pernah berhasil call API (endpoint tidak exist)
- **Impact**: 
  - Create employee functionality akan ALWAYS fail dengan 405 Method Not Allowed
  - Update employee functionality akan ALWAYS fail dengan 405 Method Not Allowed
  - CRITICAL: Halaman kelola-karyawan tidak bisa add/edit employee
- **Root Cause**: Possible out-of-sync development dengan API spec perubahan

### Issue 2: MISSING - Query Parameter cabangId Not Implemented
- **Lokasi**: `lib/actions/employee.ts` line 6-26 (fungsi `getEmployees`)
- **Problem**: 
  - API spec support optional query parameter `cabangId` untuk filter by branch
  - Fungsi `getEmployees()` tidak accept ANY parameter
  - Always fetch full employee list tanpa filter by branch
  - User tidak bisa filter employees untuk specific branch
- **Impact**: 
  - If multi-branch system, akan load employees dari SEMUA branches
  - Performance issue kalau data besar
  - Potentially security issue: user bisa lihat employees dari other branches

### Issue 3: Generic Error Messages
- **Lokasi**: `lib/actions/employee.ts` semua fungsi
- **Problem**: Semua error masuk `if (!response.ok)` dengan throw message generic.
- **Impact**: User tidak tahu perbedaan antara:
  - 401: Session expired
  - 404: Employee not found
  - 405: Method not allowed (endpoint tidak exist)
  - 500: Server error

### Issue 4: Missing Response Validation
- **Lokasi**: `lib/actions/employee.ts` semua fungsi
- **Problem**: `response.json()` tidak di-wrap try-catch untuk JSON parse error.
- **Impact**: Kalau server return text/html di error response, frontend bisa crash.

### Issue 5: No Field Validation untuk CREATE
- **Lokasi**: `lib/actions/employee.ts` line 27-50 (fungsi `createEmployee`)
- **Problem**: 
  - Function accept data object dengan multiple fields (nama, email, telepon, alamat, gaji, tanggalMasuk, status)
  - Tidak ada runtime validation kalau required fields missing
  - Server akan return 400, but error message tidak helpful
- **Impact**: Frontend validation missing, rely fully on backend validation.

### Issue 6: Types Mismatch untuk Unused Functions
- **Lokasi**: `types/employee.ts` kemungkinan define types untuk POST/PUT responses
- **Problem**: 
  - Types file probably punya `CreateEmployeeResponse`, `UpdateEmployeeResponse` types
  - Tapi API tidak support POST/PUT, jadi types ini tidak digunakan dan misleading
- **Impact**: Maintenance confusion, developers might think create/update supported

## Action Items

### Bagian 1: CRITICAL - Remove POST (Create) Function
- [ ] Delete fungsi `createEmployee()` dari `lib/actions/employee.ts` (line 27-50).
- [ ] Delete any Create-related UI forms di `app/kelola-karyawan/create/`.
- [ ] Update `types/employee.ts` untuk remove `CreateEmployeeResponse` dan related types.
- [ ] Add comment di code explaining: "Employee creation not supported by API (spec only: GET list, GET by ID, DELETE)"

### Bagian 2: CRITICAL - Remove PUT (Update) Function
- [ ] Delete fungsi `updateEmployee()` dari `lib/actions/employee.ts` (line 91-118).
- [ ] Delete any Update-related UI forms di `app/kelola-karyawan/[id]/update/`.
- [ ] Update `types/employee.ts` untuk remove `UpdateEmployeeResponse` dan related types.
- [ ] Add comment di code explaining: "Employee update not supported by API"
- [ ] Update detail page di `app/kelola-karyawan/[id]/` untuk remove edit button/functionality

### Bagian 3: Implement Query Parameter untuk GET List
- [ ] Update `getEmployees()` fungsi signature:
  ```typescript
  export async function getEmployees(cabangId?: string): Promise<EmployeesResponse> { ... }
  ```
- [ ] Build query string dengan URLSearchParams:
  ```typescript
  const params = new URLSearchParams();
  if (cabangId) params.append('cabangId', cabangId);
  fetch(`${API_BASE_URL}/api/branch-manager/employee?${params.toString()}`, ...)
  ```

### Bagian 4: Update UI untuk Reflect API Constraints
- [ ] Pada halaman `app/kelola-karyawan/page.tsx`:
  - [ ] Add branch selector/filter if multi-branch system
  - [ ] Call `getEmployees(selectedBranchId)` on branch change
  - [ ] Remove atau disable "Create Employee" button/link
  - [ ] Display message: "Employees dapat dihapus tetapi tidak dapat di-edit melalui sistem ini"
- [ ] Pada halaman `app/kelola-karyawan/[id]/detail/`:
  - [ ] Remove edit button/link
  - [ ] Display employee read-only (tidak bisa edit)
  - [ ] Show delete button untuk delete functionality
- [ ] Delete atau redirect pages:
  - [ ] `app/kelola-karyawan/create/` - not supported
  - [ ] `app/kelola-karyawan/[id]/update/` - not supported

### Bagian 5: Status Code Specific Error Handling
- [ ] Buat helper function `mapEmployeeErrorMessage(status: number, errorBody?: any): string`
- [ ] Mapping untuk setiap status:
  - `401`: "Session Anda telah berakhir, silakan login kembali"
  - `404`: "Employee tidak ditemukan"
  - `405`: "Method tidak diizinkan (endpoint config salah)"
  - `500`: "Kesalahan server, coba lagi nanti"
- [ ] Update semua fungsi (GET list, GET by ID, DELETE) untuk use helper function di error handling.

### Bagian 6: Add Response Validation dengan Try-Catch
- [ ] Wrap semua `response.json()` calls dengan try-catch:
  ```typescript
  let responseData;
  try {
      responseData = await response.json();
  } catch (parseError) {
      throw new Error("Invalid response format from server");
  }
  ```
- [ ] Apply ke semua 3 fungsi (GET list, GET by ID, DELETE).

### Bagian 7: Clarify with API Team
- [ ] Schedule meeting dengan MekarJS ERP API team untuk:
  - [ ] Confirm POST (create employee) endpoint tidak akan di-support
  - [ ] Confirm PUT (update employee) endpoint tidak akan di-support
  - [ ] Clarify apakah employee management done via different endpoint/system
  - [ ] Clarify cabangId filter behavior (filter by current user branch or get all?)
  - [ ] Get timeline kalau endpoints akan di-added dalam future

## Acceptance Criteria
- ✅ POST (create employee) function removed from code
- ✅ PUT (update employee) function removed from code
- ✅ Create/Update related UI pages removed atau properly disabled
- ✅ Query parameter cabangId implemented untuk GET list
- ✅ UI branch filter implemented (if multi-branch system)
- ✅ All error status codes (401, 404, 405, 500) handled dengan pesan spesifik
- ✅ All `response.json()` calls wrapped dengan try-catch
- ✅ Types file cleaned up (remove unused Create/Update types)
- ✅ Code comments documenting API constraints
- ✅ API team clarified future POST/PUT support

## Testing Checklist
- [ ] Test GET list tanpa cabangId parameter
- [ ] Test GET list dengan cabangId parameter (if test branch exists)
- [ ] Test GET by ID dengan valid employee id → 200
- [ ] Test GET by ID dengan invalid id → 404
- [ ] Test DELETE dengan valid employee id → 200
- [ ] Test DELETE dengan invalid id → 404
- [ ] Test DELETE tanpa token → 401
- [ ] Verify create/update endpoints not callable (404 atau 405)
- [ ] Test error response JSON parsing (if server returns HTML error)
- [ ] UI verification: no create button visible
- [ ] UI verification: no update/edit form accessible
- [ ] UI verification: delete button works
- [ ] Branch filter working (if multi-branch)

## Migration Checklist
- [ ] Backup any pending create/update employee workflows
- [ ] Confirm with product team how employee management should work going forward
- [ ] Plan alternative workflow untuk employee management (manual CSV import, different system, etc)
- [ ] Communicate to end-users about the change (can't manage employees in this UI anymore)

# Planning: Status Code Handling untuk `/api/branch-manager/landing-page` di `/app/sistem-manajemen-website`

## Tujuan
Menambahkan handling status code yang lebih spesifik untuk operasi landing page pada halaman `/app/sistem-manajemen-website`, sesuai kontrak MekarJS ERP Core Service API.

## Scope
- Entry point: `app/sistem-manajemen-website/page.tsx`
- Detail page: `app/sistem-manajemen-website/[id]/page.tsx` (optional, untuk akses by ID)
- Server actions: `lib/actions/landingPage.ts`
- API target: `GET/PUT/DELETE /api/branch-manager/landing-page*`

## Endpoint Detail

### GET /api/branch-manager/landing-page (Singleton)
- **Description**: Bersifat singleton — hanya mengembalikan dokumen terbaru jika ada.
- **Method**: GET
- **No query parameters**
- **Response**: Dokumen landing page terbaru (tidak array)

### GET /api/branch-manager/landing-page/{id} (Detail by ID)
- **Description**: Mengambil landing page berdasarkan ID unik.
- **Method**: GET
- **Parameter**: `id` (path parameter, required)

### PUT /api/branch-manager/landing-page/{id} (Update)
- **Description**: Memperbarui dokumen landing page tertentu.
- **Method**: PUT
- **Parameter**: `id` (path parameter, required)
- **Request Body**: Update fields (structure TBD dari spec response)

### DELETE /api/branch-manager/landing-page/{id} (Delete)
- **Description**: Menghapus dokumen landing page tertentu (operasi permanen).
- **Method**: DELETE
- **Parameter**: `id` (path parameter, required)
- **Note**: API spec tidak show POST create operation

## Status Code yang Perlu Ditangani

### GET /api/branch-manager/landing-page (Singleton)
- `200`: Berhasil mengambil data landing page (singleton)
- `401`: Token tidak valid atau tidak diberikan
- `404`: Landing page belum pernah dibuat
- `405`: Method tidak diizinkan
- `500`: Kesalahan internal server

### GET /api/branch-manager/landing-page/{id} (Detail)
- `200`: Berhasil mengambil data landing page
- `400`: Parameter ID tidak valid
- `401`: Token tidak valid atau tidak diberikan
- `404`: Landing page dengan ID tersebut tidak ditemukan
- `405`: Method tidak diizinkan
- `500`: Kesalahan internal server

### PUT /api/branch-manager/landing-page/{id} (Update)
- Status code untuk PUT tidak tercantum di spec search result, perlu dokumentasi lebih lanjut

### DELETE /api/branch-manager/landing-page/{id} (Delete)
- `200`: Landing page berhasil dihapus
- `400`: Parameter ID tidak valid
- `401`: Token tidak valid atau tidak diberikan
- `404`: Landing page dengan ID tersebut tidak ditemukan
- `405`: Method tidak diizinkan
- `500`: Kesalahan internal server

## Issues Ditemukan dari Audit

### Issue 1: Missing GET Detail by ID Function
- **Lokasi**: `lib/actions/landingPage.ts`
- **Problem**: API support GET `/api/branch-manager/landing-page/{id}`, tapi file tidak ada fungsi `getLandingPageById()`.
- **Impact**: User tidak bisa akses landing page versi spesifik by ID.

### Issue 2: Missing DELETE Function
- **Lokasi**: `lib/actions/landingPage.ts`
- **Problem**: API support DELETE `/api/branch-manager/landing-page/{id}`, tapi file tidak ada fungsi `deleteLandingPage()`.
- **Impact**: User tidak bisa hapus landing page versi lama dari UI.

### Issue 3: Missing POST Create Function (atau clarify apakah endpoint ada)
- **Lokasi**: `lib/actions/landingPage.ts` & API spec
- **Problem**: Spec search result tidak show POST create operation. Perlu clarify apakah POST tidak support atau tidak di-document.
- **Impact**: Kalau POST ada, landing page baru tidak bisa dibuat dari UI. Kalau POST tidak ada, hanya PUT yang bisa update singleton.

### Issue 4: Generic Error Messages
- **Lokasi**: `lib/actions/landingPage.ts` line 24 (GET), line 48 (PUT)
- **Problem**: Semua error masuk `if (!response.ok)` dengan throw message generic.
- **Impact**: User tidak tahu perbedaan antara:
  - 401: Session expired
  - 404: Landing page belum dibuat atau tidak ditemukan (tergantung operasi)
  - 400: Invalid ID format
  - 405: Method not allowed
  - 500: Server error

### Issue 5: Missing Response Validation
- **Lokasi**: `lib/actions/landingPage.ts` semua fungsi
- **Problem**: `response.json()` tidak di-wrap try-catch untuk JSON parse error.
- **Impact**: Kalau server return text/html di error response, kode bisa crash.

### Issue 6: 404 Error untuk GET Singleton Tidak Ditangani Khusus
- **Lokasi**: `lib/actions/landingPage.ts` line 24 (`getLandingPage()`)
- **Problem**: 404 berarti "Landing page belum pernah dibuat", ini adalah kondisi valid/expected (tidak error sebenarnya).
- **Impact**: UI perlu tahu distinction antara "belum ada data" (404) vs "session expired" (401) vs "server error" (500).

### Issue 7: Singleton Behavior Tidak Didokumentasikan
- **Lokasi**: `lib/actions/landingPage.ts` line 8 (comment/doc)
- **Problem**: Endpoint GET bersifat singleton, tapi kode tidak explain ini. User bisa bingung kenapa hanya bisa ambil 1 dokumen.
- **Impact**: Kalau ada multiple landing page documents, hanya yang terbaru yang di-return.

## Action Items

### Bagian 1: Implementasi GET Detail by ID & DELETE Functions
- [ ] Tambahkan fungsi `getLandingPageById(id: string)` di `lib/actions/landingPage.ts`.
  - Gunakan method GET ke endpoint `/api/branch-manager/landing-page/{id}`
  - Handle status 200, 400, 401, 404, 405, 500
- [ ] Tambahkan fungsi `deleteLandingPage(id: string)` di `lib/actions/landingPage.ts`.
  - Gunakan method DELETE ke endpoint `/api/branch-manager/landing-page/{id}`
  - Handle status 200, 400, 401, 404, 405, 500
- [ ] Clarify dengan API owner: apakah POST create operation ada atau tidak?
  - Jika ada, implementasi `createLandingPage(data)` function
  - Jika tidak, dokumentasikan bahwa landing page adalah singleton managed via PUT only

### Bagian 2: Status Code Specific Error Handling
- [ ] Buat helper function `mapLandingPageErrorMessage(status: number, errorBody?: any, operation?: 'get' | 'update' | 'delete'): string`.
- [ ] Mapping untuk setiap status:
  - `400`: `errorBody.message` atau "Parameter ID tidak valid atau format salah"
  - `401`: "Session Anda telah berakhir, silakan login kembali"
  - `404`: 
    - Jika operation === 'get' dan operasi adalah singleton: "Landing page belum pernah dibuat, silakan buat yang baru"
    - Else: "Landing page dengan ID tersebut tidak ditemukan"
  - `405`: "Method tidak diizinkan"
  - `500`: "Kesalahan server, coba lagi nanti"
- [ ] Update `getLandingPage()` untuk:
  - Handle 404 dengan message yang jelas: "Landing page belum dibuat"
  - Handle 401, 405, 500 dengan pesan spesifik
  - Dokumentasikan bahwa 404 adalah kondisi valid (landing page belum pernah dibuat)
- [ ] Update `updateLandingPage()` untuk handle 400, 401, 404, 405.
- [ ] Update `getLandingPageById()` untuk handle 400, 401, 404, 405, 500.
- [ ] Update `deleteLandingPage()` untuk handle 400, 401, 404, 405, 500.

### Bagian 3: Response Body Validation & Parsing
- [ ] Wrap semua `response.json()` dalam try-catch untuk JSON parse error.
- [ ] Jika parse gagal, throw error dengan pesan "Response format tidak valid dari server".
- [ ] Dokumentasi response structure untuk landing page (dari types/landingPage.ts).

### Bagian 4: Dokumentasi Singleton Behavior
- [ ] Update JSDoc untuk `getLandingPage()` dengan keterangan:
  - "Mengambil dokumen landing page terbaru (singleton behavior)"
  - "Jika belum ada dokumen, return 404"
  - "Hanya satu dokumen terbaru yang di-return"
- [ ] Update README atau docs untuk menjelaskan landing page adalah singleton managed via PUT.
- [ ] Jika ada multiple old documents (legacy), user bisa gunakan GET by ID untuk akses versi lama.

### Bagian 5: UI Integration & Testing
- [ ] Update halaman sistem-manajemen-website untuk:
  - Fetch landing page data via `getLandingPage()` saat load
  - Handle 404 gracefully (show "Belum ada landing page" dan tombol create/import)
  - Show landing page data di editor/form untuk update
  - Provide delete button untuk legacy versions (via GET by ID)
- [ ] Test skenario:
  - Landing page belum dibuat (404 dari GET singleton)
  - Token expired (401)
  - Invalid ID (400 dari GET by ID)
  - Landing page tidak ditemukan (404 dari GET by ID)
  - Update landing page (PUT)
  - Delete landing page versi lama (DELETE)
  - Server error (500)
- [ ] Pastikan error message user-friendly untuk setiap skenario.

### Bagian 6: Documentation & Type Safety
- [ ] Update TypeScript interface untuk clarify response structure.
- [ ] Dokumentasi request body structure untuk PUT update (dari spec atau API documentation).
- [ ] Update JSDoc untuk setiap fungsi dengan parameter, return type, error handling.
- [ ] Catat mapping status code -> error message di komentar.
- [ ] Dokumentasi tentang singleton behavior dan bagaimana handle multiple documents jika ada.

## Acceptance Criteria
- ✅ Fungsi `getLandingPageById(id)` dan `deleteLandingPage(id)` sudah diimplementasikan.
- ✅ Clarify: apakah POST create operation ada atau tidak, dan dokumentasikan di JSDoc.
- ✅ Semua operasi landing page menangani status code sesuai spec.
- ✅ Error message spesifik per status code (400, 401, 404, 405, 500).
- ✅ 404 dari GET singleton di-treat sebagai kondisi valid (tidak error sebenarnya).
- ✅ Response JSON parse di-validate (try-catch).
- ✅ Token validation (401) ditangani konsisten di semua operasi.
- ✅ Singleton behavior di-dokumentasikan dengan jelas.
- ✅ UI handle case "belum ada landing page" dengan graceful.
- ✅ Tidak ada regresi pada alur yang sudah ada (GET singleton, PUT update).

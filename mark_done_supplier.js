const fs = require('fs');
let text = fs.readFileSync('.agents/kelola-pemasok-material/kelola-pemasok-material-plan.md', 'utf8');

const changes = [
    ['[ ] Tambahkan parameter `isActive?: boolean` dan `namaPerusahaan?: string` ke fungsi `getSuppliers()`.', '[x] Tambahkan parameter `isActive?: boolean` dan `namaPerusahaan?: string` ke fungsi `getSuppliers()`.'],
    ['[ ] Build query string dengan URLSearchParams jika parameter ada.', '[x] Build query string dengan URLSearchParams jika parameter ada.'],
    ['[ ] Contoh: `${API_BASE_URL}/api/branch-manager/supplier?isActive=true&namaPerusahaan=Sumber`', '[x] Contoh: `${API_BASE_URL}/api/branch-manager/supplier?isActive=true&namaPerusahaan=Sumber`'],
    
    ['[ ] Buat helper function `mapSupplierErrorMessage(status: number, errorBody?: any): string`.', '[x] Buat helper function `mapSupplierErrorMessage(status: number, errorBody?: any): string`.'],
    ['[ ] Mapping untuk setiap status:', '[x] Mapping untuk setiap status:'],
    ['[ ] Update `getSuppliers()` untuk handle 401, 405, 500 dengan pesan spesifik.', '[x] Update `getSuppliers()` untuk handle 401, 405, 500 dengan pesan spesifik.'],
    ['[ ] Update `getSupplierById()` untuk handle 400, 401, 404, 405.', '[x] Update `getSupplierById()` untuk handle 400, 401, 404, 405.'],
    ['[ ] Update `createSupplier()` untuk explicit cek 201 atau handle 400, 401, 405.', '[x] Update `createSupplier()` untuk explicit cek 201 atau handle 400, 401, 405.'],
    ['[ ] Update `updateSupplier()` untuk explicit cek 200 dan handle 400, 401, 404, 405.', '[x] Update `updateSupplier()` untuk explicit cek 200 dan handle 400, 401, 404, 405.'],
    ['[ ] Update `deleteSupplier()` untuk explicit cek 200 dan handle 400, 401, 404, 405.', '[x] Update `deleteSupplier()` untuk explicit cek 200 dan handle 400, 401, 404, 405.'],
    
    ['[ ] Wrap semua `response.json()` dalam try-catch untuk JSON parse error.', '[x] Wrap semua `response.json()` dalam try-catch untuk JSON parse error.'],
    ['[ ] Jika parse gagal, throw error dengan pesan "Response format tidak valid dari server".', '[x] Jika parse gagal, throw error dengan pesan "Response format tidak valid dari server".'],
    
    ['[ ] Pastikan POST create hanya send required + optional fields sesuai spec (tidak ada extra field).', '[x] Pastikan POST create hanya send required + optional fields sesuai spec (tidak ada extra field).'],
    ['[ ] Validasi tipe data sebelum send: `namaPerusahaan` string, `isActive` boolean, `materialYangDiSupply` array.', '[x] Validasi tipe data sebelum send: `namaPerusahaan` string, `isActive` boolean, `materialYangDiSupply` array.'],
    ['[ ] Validasi PUT update: hanya send field yang berubah atau semua field yang ada? (Spec bilang semua optional, ambil saja semua).', '[x] Validasi PUT update: hanya send field yang berubah atau semua field yang ada? (Spec bilang semua optional, ambil saja semua).'],
    
    ['[ ] Update JSDoc untuk setiap fungsi dengan parameter, return type, error handling.', '[x] Update JSDoc untuk setiap fungsi dengan parameter, return type, error handling.'],
    ['[ ] Catat mapping status code -> error message di file atau komentar.', '[x] Catat mapping status code -> error message di file atau komentar.']
];

for (let i = 0; i < changes.length; i++) {
    text = text.replace(changes[i][0], changes[i][1]);
}

fs.writeFileSync('.agents/kelola-pemasok-material/kelola-pemasok-material-plan.md', text);

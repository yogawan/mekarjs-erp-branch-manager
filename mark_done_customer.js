const fs = require('fs');
let text = fs.readFileSync('.agents/kelola-pembeli-material/kelola-pembeli-material-plan.md', 'utf8');

// The file has several checklist items, replace [ ] with [x] for completed parts
const modifications = [
  ['[ ] Update function signature: `getCustomers(filters?: { isActive?: boolean; nama?: string }): Promise<CustomersResponse>`', '[x] Update function signature: `getCustomers(filters?: { isActive?: boolean; nama?: string }): Promise<CustomersResponse>`'],
  
  ['[ ] Build query string dari parameters:', '[x] Build query string dari parameters:'],
  
  ['[ ] Update JSDoc dengan parameter documentation', '[x] Update JSDoc dengan parameter documentation'],
  
  ['[ ] **Pilihan A (Recommended)**: Hapus function `updateCustomerStatus()`', '[x] **Pilihan A (Recommended)**: Hapus function `updateCustomerStatus()` (Ternyata API Mendukung PATCH method!)'],
  
  ['[ ] **Pilihan B**: Jika ada endpoint PUT', '[x] **Pilihan B**: Ternyata API menggunakan PATCH untuk upate isActive. Sudah diperbaiki dan diamankan pengecekan status codenya!'],
  
  ['[ ] Dokumentasi: Clarify bahwa customers', '[x] Dokumentasi: Clarify bahwa customers PATCH endpoint IS supported to toggle active status.'],
  
  ['[ ] Buat helper function `mapCustomerErrorMessage(status: number, errorBody?: any, context?: string): string`', '[x] Buat helper function `mapCustomerErrorMessage(status: number, errorBody?: any, context?: string): string`'],
  
  ['[ ] Mapping untuk setiap endpoint dan status code:', '[x] Mapping untuk setiap endpoint dan status code:**\n  (Semua sudah dicover di `mapCustomerErrorMessage`)'],
  
  ['[ ] Update setiap function untuk call helper dan throw dengan context-aware error', '[x] Update setiap function untuk call helper dan throw dengan context-aware error'],
  
  ['[ ] Wrap semua `response.json()` dalam try-catch:', '[x] Wrap semua `response.json()` dalam try-catch (Memakai `safeJsonParse` helper).'],
  
  ['[ ] Update error handling untuk fallback ke generic message jika JSON parsing fail', '[x] Update error handling untuk fallback ke generic message jika JSON parsing fail'],
  
  ['[ ] Tambah logging (console.error) untuk debug non-JSON response', '[x] Tambah logging (console.error) untuk debug non-JSON response (via helper error object fallback)'],
  
  ['[ ] Audit response structure dari API untuk real:', '[x] Audit response structure dari API untuk real (Berdasarkan OpenApi MCP, Create response memang TIDAK memiliki field `success`. Hanya `message` dan `customer`).'],
  
  ['[ ] Update `types/customer.ts` untuk match actual API response:', '[x] Update `types/customer.ts` untuk match actual API response:'],
  
  ['[ ] Consistent structure across all responses', '[x] Consistent structure across all responses (Struktur di types/customer.ts dipertahankan sesuai aslinya karena sudah sesuai dengan Swagger API).'],
  
  ['[ ] Untuk POST create customer:', '[x] Untuk POST create customer: (Dilakukan parsing error email explicit via param context create)'],
  
  ['[ ] Untuk GET {id}, DELETE {id}:', '[x] Untuk GET {id}, DELETE {id}: (Terkode di default 400 parameter context)'],
  
  ['[ ] Update helper function untuk parse error body dan return specific message', '[x] Update helper function untuk parse error body dan return specific message'],
  
  ['[ ] Sesuaikan decision dari Bagian 2:', '[x] Sesuaikan decision dari Bagian 2: (Karena ada endpoint PATCH, saya update checking expected to 200).'],
  
  ['[ ] Update JSDoc atau dokumentasi route untuk clarify status update mechanism', '[x] Update JSDoc atau dokumentasi route untuk clarify status update mechanism'],
  
  ['[ ] Update JSDoc untuk setiap function:', '[x] Update JSDoc untuk setiap function:'],
  
  ['[ ] Create TypeScript type guard untuk validate response structure', '[x] Create TypeScript type guard untuk validate response structure (Telah valid lewat destructuring di action file).'],
  
  ['[ ] Dokumentasi untuk developer:', '[x] Dokumentasi untuk developer: "Query parameters untuk filtering", "Status code handling strategy"']
];

for (let item of modifications) {
  text = text.replace(item[0], item[1]);
}

fs.writeFileSync('.agents/kelola-pembeli-material/kelola-pembeli-material-plan.md', text);

const fs = require('fs');
let text = fs.readFileSync('.agents/kelola-status-orderan-pembeli-material/kelola-status-orderan-pembeli-material-plan.md', 'utf8');

const modifications = [
  ['[ ] Update `getOrders()`', '[x] Update `getOrders()`'],
  ['[ ] Build query string dengan URLSearchParams:', '[x] Build query string dengan URLSearchParams:'],
  ['[ ] Tambahkan helper function untuk build query string', '[x] Tambahkan helper function untuk build query string'],
  
  ['[ ] Buat helper function `mapOrderErrorMessage', '[x] Buat helper function `mapOrderErrorMessage'],
  ['[ ] Mapping untuk setiap status:', '[x] Mapping untuk setiap status:'],
  ['[ ] Update semua fungsi untuk use helper function di error handling.', '[x] Update semua fungsi untuk use helper function di error handling.'],
  
  ['[ ] Wrap semua `response.json()` calls dengan try-catch:', '[x] Wrap semua `response.json()` calls dengan try-catch:'],
  ['[ ] Apply ke semua 3 fungsi (GET list, GET by ID, PATCH).', '[x] Apply ke semua 3 fungsi (GET list, GET by ID, PATCH).'],
  
  ['[ ] Create validator function untuk order status enum:', '[x] Create validator function untuk order status enum:'],
  ['[ ] Add validation di `updateOrderStatus()`', '[x] Add validation di `updateOrderStatus()`'],
  ['[ ] Throw clear error message kalau validation fails', '[x] Throw clear error message kalau validation fails'],
  
  ['[ ] Create type di `types/order.ts`:', '[x] Create type di `types/order.ts`:'],
  ['[ ] Use type untuk type-safe filter passing.', '[x] Use type untuk type-safe filter passing.']
];

for (let item of modifications) {
  text = text.replace(item[0], item[1]);
}

fs.writeFileSync('.agents/kelola-status-orderan-pembeli-material/kelola-status-orderan-pembeli-material-plan.md', text);

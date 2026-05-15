const fs = require('fs');
let text = fs.readFileSync('.agents/kelola-material/kelola-material-plan.md', 'utf8');

const changes = [
    ['[ ] **Cek dengan API owner**:', '[x] **Cek dengan API owner**: (Done via OpenAPI MCP! POST exists, PUT does not)'],
    ['[ ] Based on answer:', '[x] Based on answer: POST di-maintain, PUT dihapus.'],
    ['[ ] Document decision di planning ini', '[x] Document decision di planning ini (PUT removed)'],
    
    ['[ ] Update function signature: `getProducts(filters?: { cabangId?: string }): Promise<ProductsResponse>`', '[x] Update function signature: `getProducts(filters?: { cabangId?: string }): Promise<ProductsResponse>`'],
    ['[ ] Build query string dari parameters:', '[x] Build query string dari parameters:'],
    ['[ ] Update JSDoc dengan parameter documentation', '[x] Update JSDoc dengan parameter documentation'],
    
    ['[ ] Buat helper function `mapProductErrorMessage(status: number, errorBody?: any, context?: string): string`', '[x] Buat helper function `mapProductErrorMessage(status: number, errorBody?: any, context?: string): string`'],
    ['[ ] Mapping untuk setiap status code:', '[x] Mapping untuk setiap status code:'],
    ['[ ] Update setiap function untuk handle status code dan throw dengan helper', '[x] Update setiap function untuk handle status code dan throw dengan helper'],
    
    ['[ ] Wrap semua `response.json()` dalam try-catch:', '[x] Wrap semua `response.json()` dalam try-catch:'],
    ['[ ] Update error handling untuk fallback ke generic message jika JSON parsing fail', '[x] Update error handling untuk fallback ke generic message jika JSON parsing fail'],
    
    ['[ ] Update `createProduct()` dengan explicit 201 check', '[x] Update `createProduct()` dengan explicit 201 check'],
    ['[ ] Remove `updateProduct()` function', '[x] Remove `updateProduct()` function'],
    
    ['[ ] Validate response structure:', '[x] Validate response structure:'],
    ['[ ] Type guard function untuk validate `Product` entity', '[x] Type guard function untuk validate `Product` entity'],
    ['[ ] Update JSDoc untuk explain response structure', '[x] Update JSDoc untuk explain response structure'],
    
    ['[ ] Update JSDoc untuk semua functions di `lib/actions/product.ts`', '[x] Update JSDoc untuk semua functions di `lib/actions/product.ts`'],
    ['[ ] Document endpoint status (POST/PUT available atau tidak)', '[x] Document endpoint status (POST available, PUT tidak)'],
    ['[ ] Document filter parameters dan response structure', '[x] Document filter parameters dan response structure'],
    ['[ ] Update `types/product.ts` comments untuk explain branch populated data', '[x] Update `types/product.ts` comments untuk explain branch populated data'],
    ['[ ] Catat decision tentang POST/PUT endpoints di file ini', '[x] Catat decision tentang POST/PUT endpoints di file ini (PUT dihapus, Create dibiarkan)']
];

for (let i = 0; i < changes.length; i++) {
    text = text.replace(changes[i][0], changes[i][1]);
}

fs.writeFileSync('.agents/kelola-material/kelola-material-plan.md', text);

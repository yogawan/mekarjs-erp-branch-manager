# Rencana Integration Test - MekarJS ERP Branch Manager

## Overview
Integration test menggunakan **MSW** (Mock Service Worker) untuk mock API responses dan **RTL** (React Testing Library) untuk render + interaksi komponen. Fokus pada test flow end-to-end di level halaman Next.js App Router.

## Tools
- `msw` v2 — mock HTTP request di server (Node.js) environment
- `@testing-library/react` — render komponen, query, user-event
- `vitest` — test runner (jsdom environment)
- `next/navigation` mock — stub `useRouter`, `usePathname`, `redirect`

## Action Items

### Phase 1: MSW Setup
- [ ] Install `msw` dependency
- [ ] Create `tests/setup/msw-server.ts` — MSW server instance + lifecycle hooks
- [ ] Create `tests/setup/handlers/` — shared mock handlers per domain
- [ ] Update `vitest.config.ts` — tambah setupFiles, pastikan jsdom environment
- [ ] Update `vitest-setup.ts` — import MSW server setup

### Phase 2: Mock Handlers
- [ ] `handlers/auth.ts` — POST `/api/branch-manager/account/login`, GET `/profile`
- [ ] `handlers/product.ts` — GET `/product`, POST `/product`, GET `/product/:id`, PUT, DELETE
- [ ] `handlers/finance.ts` — GET `/finance?type=overview|income|expenses|cashflow|payments`
- [ ] `handlers/sale.ts` — GET `/sale`, POST, GET `/:id`, PUT, DELETE
- [ ] `handlers/purchase.ts` — GET `/purchase`, POST, GET `/:id`, PUT, DELETE
- [ ] `handlers/customer.ts` — GET `/customers`, POST, GET `/:id`, PATCH, DELETE
- [ ] `handlers/employee.ts` — GET `/employee`, POST, GET `/:id`, PUT, DELETE

### Phase 3: Integration Test Pages
- [ ] `tests/integration/login.test.tsx` — flow login sukses, gagal, validasi field kosong
- [ ] `tests/integration/dashboard.test.tsx` — render overview, income, expenses, cashflow
- [ ] `tests/integration/product-list.test.tsx` — render list, empty state, filter
- [ ] `tests/integration/create-purchase.test.tsx` — form fill + submit, validasi error
- [ ] `tests/integration/sale-list.test.tsx` — render list, delete confirmation

### Phase 4: Scripts
- [ ] Tambah `test:integration` script di `package.json`

## Test Structure
```
tests/
├── setup/
│   ├── msw-server.ts          # MSW server + lifecycle
│   ├── handlers/
│   │   ├── index.ts           # Re-export all handlers
│   │   ├── auth.ts
│   │   ├── product.ts
│   │   ├── finance.ts
│   │   ├── sale.ts
│   │   ├── purchase.ts
│   │   └── customer.ts
│   └── test-utils.tsx          # Custom render with providers
└── integration/
    ├── login.test.tsx
    ├── dashboard.test.tsx
    ├── product-list.test.tsx
    ├── create-purchase.test.tsx
    └── sale-list.test.tsx
```

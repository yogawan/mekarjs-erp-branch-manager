# MekarJS ERP — Branch Manager (End User)

![Preview Application](https://res.cloudinary.com/dy4hqxkv1/image/upload/v1765810437/Screenshot_from_2025-12-15_21-43-51_zilisf.png)

Next.js 16 App Router application for branch manager operations at PT. Mekar Jaya Sejahtera.

## Prerequisites

- **Node.js** >= 20
- **Bun** (recommended package manager)
- **Cypress** (for E2E testing, auto-installed)

## Getting Started

```bash
bun install
bun run dev         # Start dev server on port 3001
```

Open [http://localhost:3001](http://localhost:3001).

## Environment Variables

Copy `.env.example` (or create `.env.local`):

```bash
NEXT_PUBLIC_CORE_SERVICE_BASE_URL_API=https://mekarjs-erp-core-service.yogawanadityapratama.com
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `bun run dev` | Start Next.js dev server (port 3001) |
| `bun run build` | Production build |
| `bun run start` | Start production server |
| `bun run lint` | Biome check (lint + format) |
| `bun run format` | Biome format write |
| `bun run clean` | Remove `.next`, `node_modules`, `build`, cypress artifacts |

### Testing

| Script | Description |
|--------|-------------|
| `bun run test:unit` | Vitest unit tests (229 tests) |
| `bun run test:components` | Vitest RTL component tests |
| `bun run test:integration` | MSW + RTL integration tests |
| `bun run cypress:open` | Open Cypress GUI |
| `bun run cypress:run` | Run Cypress headless |
| `bun run test:e2e` | Start dev server + open Cypress |
| `bun run test:e2e:ci` | Start dev server + Cypress headless (CI) |

### Documentation

| Script | Description |
|--------|-------------|
| `bun run ladle:serve` | Start Ladle component storybook |
| `bun run ladle:build` | Build Ladle static site |

## Project Structure

```
app/                    # Next.js App Router pages
components/
├── atoms/              # Smallest UI primitives (Button, Label, LogoutButton, TanyaAIFab)
├── molecules/          # Composed components (NavLink, PageLoadingIndicator)
└── organisms/          # Complex sections (Footer, LoginForm, ProductList, Sidebar, ...)
contexts/               # React contexts (ThemeContext)
lib/
├── actions/            # Next.js Server Actions (auth, CRUD per entity)
├── config/             # API config
└── utils/              # Formatting utilities
types/                  # TypeScript type definitions
tests/
├── setup/              # MSW server, test-utils, handlers
│   └── handlers/       # Mock API handlers per domain
cypress/
├── e2e/                # Cypress E2E test specs
└── support/            # Custom commands, intercept aliases
.ladle/                 # Ladle storybook config + Next.js mocks
docs/
├── architecture/       # App screen summaries
├── planning/           # Backlog, test plans
├── audit/              # Audit reports
└── api-upstream/       # API contract docs per module
.agents/skills/         # Agent skills (vitest, RTL, MSW, cypress, snippet-inject)
.claude/skills/         # Claude Code skills (symlinks)
.circleci/              # CI/CD pipeline config
```

## CI/CD

CircleCI pipeline (`.circleci/config.yml`):

```
lint + unit tests → E2E tests (Cypress)
```

## Testing Summary

| Layer | Tool | Tests |
|-------|------|-------|
| Unit | Vitest | 192 (lib actions, utils, types) |
| Component | RTL + Vitest | 37 (all UI components + ThemeContext) |
| Integration | MSW + RTL | 6 (login page) |
| E2E | Cypress | 12 (login, dashboard, navigation, logout) |
| Visual | Ladle | 13 stories (all components) |

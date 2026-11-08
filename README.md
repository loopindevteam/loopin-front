# Loopin

Frontend Next.js 16 de **Loopin** — fidelización, cupones y puntos para comercios y clientes.

## Requisitos

- Node.js 20+
- Backend FastAPI en marcha (`NEXT_PUBLIC_API_BASE_URL`)

## Variables de entorno

Copiá `.env.local` (no versionado) con al menos:

```env
NEXT_PUBLIC_API_BASE_URL=https://tu-api.ejemplo.com
```

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo |
| `npm run dev:turbo` | Dev con Turbopack |
| `npm run build` | Build de producción |
| `npm run start` | Servir build |
| `npm run lint` | ESLint |
| `npm run test` | Jest (unitarios) |
| `pnpm build:e2e` | Build de producción apuntando a la API simulada de los E2E (`e2e/mock-api.mjs`) |
| `npm run test:e2e` | Playwright — smoke auth + URL sync, contra la API simulada (requiere `pnpm build:e2e`) |
| `npm run verify` | Lint + build + test (gate pre-release) |

## Documentación del proyecto

| Documento | Contenido |
|-----------|-----------|
| [REFACTORING_PROGRESS.md](./REFACTORING_PROGRESS.md) | Estado real del refactor (fases 0–5) y migración server (fases 0–7) |
| [REFACTORING_PLAN.md](./REFACTORING_PLAN.md) | Plan original de refactoring del frontend |
| [docs/SERVER_MIGRATION.md](./docs/SERVER_MIGRATION.md) | Migración RSC, cookies httpOnly, `searchParams`, cache tags — **referencia técnica principal** |
| [docs/SMOKE_CHECKLIST.md](./docs/SMOKE_CHECKLIST.md) | Checklist manual pre-release + `npm run verify` |
| [docs/E2E.md](./docs/E2E.md) | Playwright: qué testea, API simulada, prerrequisitos, troubleshooting |
| [docs/PRODUCTION_RUNBOOK.md](./docs/PRODUCTION_RUNBOOK.md) | Deploy, cookies, middleware, URL params, troubleshooting |

## Arquitectura (resumen)

- **Auth:** JWT en cookies `httpOnly` (`loopin_token`, `loopin_meta`); sync vía `/api/auth/session`
- **Proxy (Next 16):** `src/proxy.ts` — redirects por rol y rutas protegidas (antes `middleware.ts`)
- **Datos:** páginas protegidas en Server Components + `createServerPage()` + `InitialDataProvider`
- **Mutaciones:** Server Actions + `updateTag()` (Next 16)
- **Listas:** estado en URL (`useListUrlState` encargado, `UserSearchParamsProvider` cliente)
- **Landing `/`:** shell RSC (`HomeLandingShell`) + capa client GSAP (`HomeLandingClient`)

## Rutas principales

| Área | Prefijo | Rol |
|------|---------|-----|
| Landing / auth | `/`, `/login`, `/register`, `/auth` | Público |
| Cliente | `/home`, `/explorar`, `/comercios`, `/cupones`, `/promociones`, `/perfil` | `cliente` |
| Encargado | `/res/*` | `encargado` |

Convenciones de query string: ver tablas en [docs/SERVER_MIGRATION.md](./docs/SERVER_MIGRATION.md) (Fases 6 y 7).

## Verificación antes de deploy

```bash
npm run verify   # lint + build + test
pnpm build:e2e   # build para E2E, apuntando a la API simulada
npm run test:e2e # smoke E2E: levanta la API simulada y `next start`
npm run lint     # eslint src (0 warnings)
```

Checklist operativo: [docs/PRODUCTION_RUNBOOK.md](./docs/PRODUCTION_RUNBOOK.md) · Smoke manual: [docs/SMOKE_CHECKLIST.md](./docs/SMOKE_CHECKLIST.md)

---

*Migración server Fases 0–7 completadas (2026-05-19).*

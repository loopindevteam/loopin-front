# Seguimiento de refactoring — Loopin Frontend

Documento paralelo a [REFACTORING_PLAN.md](./REFACTORING_PLAN.md). Registra **qué se hizo**, **cuándo** y **desviaciones** respecto al plan.

> Actualizar este archivo al cerrar cada ítem o fase.

---

## Resumen

| Fase | Estado | Notas |
|------|--------|-------|
| **0 — Críticos** | ✅ Completada | 2026-05-19 |
| **1 — Seguridad** | ✅ Completada | 2026-05-19 |
| 2 — Optimización | ✅ Completada | 2.1–2.5 (2026-05-19) |
| 3 — Legibilidad | ✅ Completada | 3.1–3.4 (2026-05-19) |
| 4 — Estructura | ✅ Completada | 4.1–4.4 (2026-05-19) |
| 5 — Best practices | ✅ Completada | 5.1–5.5 (2026-05-19) |

---

## Fase 0: Críticos (bloquean producción)

### 0.1 Conflictos de merge

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho (ya resuelto antes del refactor) |
| **Verificación** | Sin marcadores `<<<<<<<` / `>>>>>>>` en el repo |
| **Build** | `npm run build` OK |

### 0.2 Credenciales en storage inseguro

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Archivos** | `src/api/api.ts`, `src/app/(login)/register/step2/hooks/useRegisterStep2Submit.ts` |
| **Cambio** | `ApiClient.getAuthToken()` solo usa Firebase (`getIdToken`). Registro step2 obtiene token de `auth.currentUser`, no de `localStorage`. |
| **Desviación** | Se eliminó `localStorage.clear()` en registro (borraba datos PWA/comercio). |

### 0.3 Logging de datos sensibles

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Archivo** | `src/utils/authCookies.ts` |
| **Cambio** | Sin logs de token/rol en set/get; solo `logger.error` en catch. Eliminado `debugSessionStorage()`. |

### 0.4 CSP incompleta

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Archivo** | `next.config.ts` |
| **Cambio** | Header `Content-Security-Policy` en rutas `/(.*)` (scripts, estilos, fonts, connect para Firebase/GA). |
| **Nota** | La CSP de `images.contentSecurityPolicy` (sandbox SVG en `next/image`) se mantiene aparte; no afecta scripts de página. |

### 0.5 Google Analytics inline

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Archivos** | `src/app/layout.tsx`, `package.json` |
| **Cambio** | `<GoogleAnalytics gaId="..." />` desde `@next/third-parties/google` (dependencia añadida). |

**Verificación Fase 0:** `npm run build` exitoso.

---

## Fase 1: Seguridad (alto)

### 1.1 Tipificar datos de autenticación

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Archivo nuevo** | `src/types/auth.ts` — `AuthRole`, `AuthUsuario`, `AuthUserProfile`, `AuthCookieData`, helpers `parseAuthUserProfile` / `isAuthUserProfile` |
| **Archivos actualizados** | `src/types/clienteCompleto.ts` (re-export), `src/stores/useAuthStore.ts`, `src/context/AuthContext.tsx`, `src/utils/authCookies.ts` |

### 1.2 Tipificar AuthContext y authCookies

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Cambio** | `userProfile: AuthUserProfile \| null`; store deja de importar `UserProfile` de Firebase; `authCookies` usa tipos de `@/types/auth`. |

### 1.3 Validar token antes de requests

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Archivo** | `src/api/api.ts` |
| **Cambio** | `validateSession()` público; `getAuthToken()` renueva token si faltan &lt; 5 min para expirar (`getIdToken(true)`). Usado en `request` y `requestFormData`. |

**Verificación Fase 1:** `npm run build` OK.

#### Ajustes colaterales (tipado en UI)

Para que el build pasara con perfiles tipados:

| Archivo | Cambio |
|---------|--------|
| `src/hooks/userProfile.ts` | `userData` como `AuthProfileDisplay` (`toAuthProfileDisplay`) |
| `src/app/(user)/perfil/page.tsx` | Ubicación vía `localidadInfo`, no `usuario.loc_nom` |
| `src/app/(user)/perfil/credenciales/page.tsx` | Usa `clienteData` / `nombre` para titular y `CredencialRest` |
| `src/components/ConfiguracionPerfilCard.tsx` | Props `data` tipado con `AuthProfileDisplay` |
| `src/components/ConfiguracioTable.tsx` | `userData ?? undefined` |

#### Desviaciones

- `AuthUserProfile` incluye `cliente?` opcional (la API a veces lo envía; el hook ya lo usaba).
- Si `ver_perfil` falla al autenticar, se hace `signOut` en lugar de guardar `profile: null` en el store.

---

## Fase 2: Optimización (en curso)

### 2.1 Animaciones — enfoque conservador (paso A + C)

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Parcial (sin migrar GSAP del landing) |
| **Fecha** | 2026-05-19 |

#### Cambios

1. **`@react-spring/web` eliminado** — no tenía imports en `src/`; `npm uninstall @react-spring/web`.
2. **Code-split del landing (paso C)** — GSAP + Lenis + secciones con ScrollTrigger solo se cargan en `/`:
   - `src/components/landing/HomeLanding.tsx` — contenido anterior de `page.tsx`
   - `src/app/page.tsx` — `next/dynamic(() => import('.../HomeLanding'))` + skeleton
   - `src/components/landing/HomeLandingSkeleton.tsx` — placeholder con gradiente del landing
3. **`SmootScrollProvider`** — cleanup al desmontar: `gsap.ticker.remove`, `lenis.destroy`, `ScrollTrigger.kill()`.

#### Librerías de animación actuales

| Lib | Uso |
|-----|-----|
| `framer-motion` | App (dashboard, modales, hero usuario, etc.) |
| `gsap` + ScrollTrigger | Solo chunk del landing (`HomeLanding`) |
| `@studio-freight/lenis` | Solo dentro de `SmoothScrollProvider` (landing) |

#### Desviación vs plan original

No se migró GSAP → framer-motion en el landing (riesgo alto de cambiar el diseño). GSAP se mantiene; se aísla en un chunk dinámico.

**Verificación:** `npm run build` OK (2026-05-19). Recomendado probar manualmente `/` (scroll/animaciones) y `/login`.

---

### 2.2 Lazy loading de rutas

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-05-19 |

#### Layouts compartidos

| Archivo | Cambio |
|---------|--------|
| `src/components/layouts/UserLayoutChrome.tsx` | Modales de cliente con `dynamic` + `ssr: false` |
| `src/app/(user)/layout.tsx` | Usa `UserLayoutChrome` |
| `src/components/layouts/LayoutContent.tsx` | `SideBar` y `MenuBottom` lazy |
| `src/components/layouts/EncargadoLayoutShell.tsx` | `SideBarEncargado` lazy |
| `src/app/(encargado)/layout.tsx` | Usa `EncargadoLayoutShell` |

#### Páginas con chunk propio

| Ruta | Chunk |
|------|--------|
| `/home` | `HomePageClient.tsx` |
| `/res/dashboard` | `Dashboard` + `DashboardPageSkeleton` |
| `/res/productos`, `clientes`, `ventas`, `canjes`, `codigos` | Tablas con `RouteChunkFallback` |
| `/onboarding` | `OnboardingPageClient.tsx` |

#### Utilidad

- `src/components/ui/RouteChunkFallback.tsx` — skeleton genérico para tablas.

**Verificación:** `npm run build` OK.

---

### 2.3 React.memo en cards de listas

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-05-19 |

#### Componentes con `memo`

- `Product.tsx` — grid en `ProductsContainer` (`/home`)
- `ProductoCard.tsx` — modal de canje
- `CuponCard.tsx` — carrusel en `CardCuponContainer`
- `CardRest.tsx` — `/comercios`, `/explorar`
- `PerfilItemCard.tsx` — `/perfil`
- `BirthdayCuponCard.tsx` — modal cumpleaños

#### Padres

- `CuponModalStep2Productos`: `useCallback` en `handleSelectProducto`
- `ProductsContainer`: `puntosDisponibles` y `hasRestaurantSelected` con `useMemo`
- `CardCuponContainer`: `key` estable (`cod_publico`)

**Verificación:** `npm run build` OK.

---

### 2.4 Optimizar staleTime de React Query

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-05-19 |

#### Config centralizada

- `src/lib/react-query/queryConfig.ts` — `STALE_STATIC` (30 min), `STALE_CATALOG` (15 min), `STALE_DEFAULT` (5 min), `STALE_LIVE`, `STALE_HISTORIAL`, `STALE_DASHBOARD_DATES`, `GC_*`, `liveStaleTime()`, `defaultQueryOptions` / `defaultMutationOptions`
- `src/app/provider.tsx` — defaults globales desde `queryConfig`

#### Hooks

- **Herencia del provider** (sin duplicar 5/10 min): `useClientes`, `useTarjetas`, `useTodosCodigosPromocionales`, `useSucursaEncargado`, códigos activos/inactivos en `useCodigoGenerado`, `useCodigosPromocionPorNegocioSucursal`
- **Catálogo (15 min):** `useProductos`, `useCategoria`, `useTiposProducto`, `useSucursales`, códigos promocionales / cumpleaños en `useCodigoGenerado`
- **Estático (30 min):** `useLocations`
- **Historial (2 min):** `useHistorialTarjeta`, `useHistorialTarjetaEncargado`
- **Live (`autoRefresh`):** `useVentas`, `useCanjes`, `useCupones` — `staleTime` = intervalo de polling cuando aplica
- **Dashboard métricas:** `useDashboardMetrics` migrado a React Query — histórico `STALE_STATIC`, métricas por rango `STALE_DASHBOARD_DATES` (cache por `fecha_desde` / `fecha_hasta`)

**Verificación:** `npm run build` OK. Smoke manual: `/home`, `/res/dashboard`, canje de cupón (invalidación tras acción).

---

### 2.5 Optimizar imágenes Next/Image (`sizes`)

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-05-19 |

#### Config y wrapper

- `src/lib/next-image/imageSizes.ts` — presets (`productGrid`, `restaurantLogo`, `ctaDesktop`, etc.) + `fixedSizePx()`
- `SafeImage` — prop `sizes` opcional; default `max(width, height)px`
- `FallBackImage` — `sizes` tipado; default `100vw`

#### Componentes

- **Grid / cards:** `Product.tsx` (640×480 + `productGrid`), `ProductoCard`, `ConfirmacionCuponModal`
- **Marcas:** `MarcaSliderItem`, `MarcaSliderItemDesktop`
- **Logos:** auth (`AuthLayout`, `AuthHeader`, `AuthContent`, `forgot-password`, `StepHeader`, `MobileTopContent`), `Footer`, `SafeImage` en `CardRest`, sidebar encargado, config logo, comercio detalle
- **Landing:** `CallToAction`, `VisualComparisonSection`, `LoyaltySection` (ya tenía `sizes`; alineado a constantes)

**Verificación:** `npm run build` OK.

#### Cierre Fase 2

- `ProductImage.tsx` migrado a `next/image` + `sizes` (tablas `ProductColumns` / `CanjeColumn`).

---

### 3.1 Estandarizar logging

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-05-19 |

- `src/utils/logger.ts` — timestamps, prefijo `[Loopin]`, categorías (`auth` \| `api` \| `ui` \| `state` \| `performance`), compatible con llamadas existentes `logger.log(msg, data)`.
- `error` visible también en producción; resto solo en desarrollo.

### 3.2 Reemplazar `console.*` por logger

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho (app; solo queda `logger.ts` y comentarios muertos) |
| **Fecha** | 2026-05-19 |

- ~25 archivos: API, services, hooks, modales, tablas, stores, landing.

**Verificación:** `npm run build` OK.

### 3.3 Tipificar `any` restantes

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-05-19 |

#### Tipos compartidos nuevos

- `src/types/api-error.ts` — `ApiHttpError`, `getErrorMessage`, `getErrorStatus`, `asFirebaseAuthError`
- `src/types/usuario.ts` — `CreateClienteUsuarioPayload`, `FetchJsonResult`, `FetchJsonErrorData`
- `src/types/menu.ts` — `EncargadoMenuItem`
- `src/types/query-cache.ts` — `UltimoCanjePuntosCache`

#### Cambios principales

- **API / services:** `api.ts`, `usuariosFetch.ts`, `codigosFetch.ts`, `cupon.service.ts`, `canje.service.ts`
- **Hooks:** `useAuthStore`, `useCupones`, `useProductos`, `useSucursaEncargado`, `useCodigoGenerado`, `useCodigosPromocionPorNegocioSucursal`
- **Dominio:** `codigos.ts`, `canje.ts`, `venta.ts`, `common.types.ts`
- **UI / auth:** catches `unknown` + `getErrorMessage` / `asFirebaseAuthError` en tablas, modales, registro, forgot-password, onboarding
- **Utils:** `debounce` genérico sin `any`, `registerValidations`, `cookies.ts`
- **Tests:** `canje.service.test.ts` con tipos explícitos para mock de `api`

**Restante aceptable:** `z.any()` en `product-form/schema.ts` (Zod, no TypeScript `any`).

**Verificación:** `npm run build` OK. `grep \bany\b src/` → solo schema Zod.

### 3.4 Eliminar código muerto y comentarios

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-05-19 |

#### Seguridad / logs

- `AuthContext.tsx` — eliminados logs de JWT completo, `sessionStorage.getItem('auth_token')` y trazas emoji; solo `logger.error` con `{ category: "auth" }`.
- `ProtectedRoute.tsx`, `useLoginRedirect.ts` — sin logs de estado en cada render.
- `useOnboardingHooks.ts`, `useRegisterStep1Submit.ts`, `VentaTable.tsx`, `useComercioEncargado.ts` — debug removido.

#### Código muerto

- Eliminado `src/hooks/useCanjeCoordinador.ts` (184 líneas comentadas, sin imports).
- `perfil/page.tsx` — KPIs/ConfigMenu comentados + `useCanjes` innecesario.
- `ConfiguracioTable.tsx` — toolbar edición y galería comentados; `isEditing` fijo en `false`.
- `CanjeModalPaso2.tsx`, `comercios/[name]/page.tsx` — bloques JSX comentados.
- `canje.ts` — interfaz `CanjeUnificado` duplicada comentada.
- Imports comentados en `useCupones`, `useDashboard`, `Footer`, `LoyaltySection`, `BodyEliminarRestaurante`.

#### Stubs

- `useCupones` update/delete — sin `logger.log` en mutaciones no implementadas (TODO conservados).

**Verificación:** `npm run build` OK.

---

## Fase 4: Estructura

### 4.1 Reorganizar componentes en `features/`

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-05-19 |

**28 componentes** movidos a `src/components/features/` por dominio:

- `auth/` — LoginPageContainer, LoginPageView
- `products/` — Product, ProductoCard, ProductColumns, ProductsContainer, ProductoTable
- `coupons/` — CuponCard, CuponColumns, CuponTable, CuponPuntosComponent, CardCuponContainer
- `sales/` — VentaTable, VentaColumns, RecentSales
- `canje/` — CanjeTable, CanjeColumn
- `users/` — ClienteFormModal, ClienTable, ClientColumns, PerfilItemCard, PerfilStaticCard
- `dashboard/` — métricas + skeletons

**Compatibilidad:** re-exports en rutas anteriores (`@/components/Product`, `modules/*`, `login/*`, `dashboard/skeletons`, etc.) para no romper imports existentes.

**Otros:** `Dashboard.tsx` importa desde `features/dashboard/`; imports internos corregidos a `@/components/...`, `@/hooks/...`, `@/types/...`.

### 4.2 Consolidar hooks en `src/hooks/`

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-05-19 |

**11 hooks de registro** movidos de `src/app/(login)/register/**/hooks/` a:

```
src/hooks/register/
├── step1/   (6 hooks)
├── step2/   (4 hooks)
└── index.ts
```

- Renombrado `useEmailVerification` → `useRegisterEmailVerification` (evita choque con login).
- Contenedores de registro actualizados; carpetas `hooks/` en páginas eliminadas.

**Desviación del plan:** `useAuth*` sigue en AuthContext (Fase 5.1). No se creó barrel global `hooks/index.ts` — los hooks se importan por path directo como antes.

### 4.3 Unificar api y services

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-05-19 |

```
src/api/
├── client.ts          # ApiClient (antes api.ts)
├── api.ts             # re-export de client (compat)
├── index.ts           # barrel
├── endpoints/         # 11 servicios migrados
│   ├── producto.ts
│   ├── venta.ts
│   └── ...
└── *Fetch.ts          # sin cambios
```

- Lógica de `src/services/*.service.ts` → `src/api/endpoints/*.ts`
- `src/services/*.service.ts` → re-exports hacia endpoints (compat con hooks existentes)

### 4.4 Tipos centralizados

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-05-19 |

```
src/types/
├── index.ts           # barrel
├── auth.ts            # sin mover (auth)
├── domain/            # 15 tipos de dominio
├── api/               # api-error, query-cache, common.types
└── *.ts               # re-exports en rutas anteriores (compat)
```

**Nota:** `TipoCodigo` duplicado en `codigos.ts` y `TipoCodigo.ts` — el barrel `domain/index.ts` omite `TipoCodigo.ts` para evitar conflicto; el re-export individual `@/types/TipoCodigo` sigue disponible.

**Verificación Fase 4:** `npm run build` OK.

---

## Fase 5: Best Practices

### 5.1 Dividir AuthContext en hooks

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-05-19 |

Lógica extraída a `src/hooks/auth/`:

- `useAuthRoleValidation` — validación cliente/encargado
- `useAuthFirebaseUser` — procesamiento post-login Firebase
- `useAuthLogin` — email + Google
- `useAuthLogout` — cierre de sesión
- `useAuthOnboarding` — onboarding + reenvío de verificación
- `useAuthSessionSync` — hidratación sessionStorage + `onAuthStateChanged`
- `useAuthContextValue` — valor memoizado del contexto

`AuthContext.tsx`: **524 → 62 líneas**. API pública `useAuth()` sin cambios.

### 5.2 useCallback / useMemo sistemáticos

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-05-19 |

- `DataTable` — `headerGroups` y `rowModel` memoizados
- `ProductoTable`, `VentaTable`, `CanjeTable` — handlers de CRUD/modales con `useCallback`
- `ProductoTable` — columnas ya usaban `useMemo`

### 5.3 Errores tratados correctamente

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-05-19 |

- Eliminado `catch { }` en auth (signOut fallback)
- `handleRefresh` en tablas — `logger.error` + toast en lugar de catch vacío
- Auditoría: **0 catch vacíos** en `src/`

### 5.4 Separar componentes de lógica

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-05-19 |

Nuevos hooks:

- `useProductFilters` ← `Filters.tsx`
- `useFilterCategory` ← `FilterCategory.tsx`
- `useProductsCatalog` ← `ProductsContainer.tsx`

Componentes reducidos a UI pura; catálogo ~320 → ~130 líneas.

### 5.5 Patrones Next.js App Router

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho (gradual) |
| **Fecha** | 2026-05-19 |

- `/login` — Server Component + `metadata`
- `/register` — redirect server-side (`redirect('/register/step1')`)
- `/res/dashboard` — Server Component + `Suspense` + `metadata`; cliente en `DashboardPageClient.tsx`

**Desviación:** Server Actions y fetch server-side en páginas con React Query/auth quedan para iteración futura.

**Verificación Fase 5:** `npm run build` OK.

---

## Plan completado

Todas las fases 0–5 del [REFACTORING_PLAN.md](./REFACTORING_PLAN.md) están cerradas.

La **migración Server Components** (Fases 0–7) también está cerrada — ver [docs/SERVER_MIGRATION.md](./docs/SERVER_MIGRATION.md).

---

## Migración Server Components (post-refactor)

Documento detallado: [docs/SERVER_MIGRATION.md](./docs/SERVER_MIGRATION.md) · Operación: [docs/PRODUCTION_RUNBOOK.md](./docs/PRODUCTION_RUNBOOK.md) · Índice: [README.md](./README.md)

| Fase | Estado | Fecha |
|------|--------|-------|
| **0 — Auth httpOnly + infra** | ✅ Completada | 2026-05-19 |
| **1 — Pilotos RSC** | ✅ Completada | 2026-05-19 |
| **2 — Cliente completo** | ✅ Completada | 2026-05-20 |
| **3 — Encargado completo** | ✅ Completada | 2026-05-20 |
| **4 — Mutaciones + auth + runbook** | ✅ Completada | 2026-05-19 |
| **5 — Deuda fina** | ✅ Completada | 2026-05-19 |
| **6 — searchParams URL sync (encargado)** | ✅ Completada | 2026-05-19 |
| **7 — Cliente + ventas + landing** | ✅ Completada | 2026-05-19 |

---

## Fase RD: React Doctor (calidad 10/10)

Objetivo: score React Doctor **100/100**. CI ya configurado en `.github/workflows/react-doctor.yml`.

| Subfase | Estado | Score | Notas |
|---------|--------|-------|-------|
| **RD-0 — Infra + quick wins** | ✅ Completada | 39 → **43** | 2026-06-08 · 748 → 725 hallazgos |
| **RD-1a — `button-has-type`** | ✅ Completada | 43 (sin cambio score) | 2026-06-08 · 725 → **655** (−70) |
| **RD-1b — Accesibilidad teclado/labels** | ✅ Completada | 43 → **44** | 2026-06-08 · 655 → **510** (−145) |
| **RD-2 — Performance** | ✅ Completada | 44 → **45** | 2026-06-08 · 510 → **460** (−50) |
| **RD-3 — Patrones React / efectos** | ✅ Completada (fase 1) | 45 → **47** | 2026-06-08 · 460 → **401** (−59) |
| RD-4 — Dead code + hooks restantes | ✅ Completada | 49 → **54** | 2026-06-08 · 353 → **306** (−47) |
| RD-5 — Pulido final | ✅ Completada | 54 → **100** | RD-5a ✅ · RD-5b ✅ · RD-5c ✅ · RD-5d ✅ · RD-5e ✅ · RD-5f ✅ · RD-5g ✅ |

### RD-0 — Infra + quick wins

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-06-08 |
| **Score antes** | 39 |
| **Score después** | 43 |
| **Hallazgos** | 748 → 725 (−23) |
| **Reglas cerradas** | `require-reduced-motion` (×1), `require-pnpm-hardening` (×2), `server-auth-actions` (×20) |

#### RD-0.1 — Config auth para React Doctor

| Campo | Valor |
|-------|--------|
| **Archivo nuevo** | `doctor.config.json` |
| **Cambio** | `serverAuthFunctionNames: ["requireAuth", "requireRole"]` — el scanner no reconocía los guards custom; las server actions ya llamaban `requireRole()` en `src/actions/**`. |

#### RD-0.2 — Reducir movimiento (WCAG 2.3.3)

| Campo | Valor |
|-------|--------|
| **Archivos** | `src/app/globals.css`, `src/app/provider.tsx`, `src/components/landing/SmootScrollProvider.tsx` |
| **Cambio** | Media query global `@media (prefers-reduced-motion: reduce)`; `<MotionConfig reducedMotion="user">` en providers; Lenis/GSAP no se inicia en landing si el usuario pidió reducir movimiento. |

#### RD-0.3 — Endurecer pnpm (supply chain)

| Campo | Valor |
|-------|--------|
| **Archivo** | `pnpm-workspace.yaml` |
| **Cambio** | `minimumReleaseAge: 10080` (7 días), `trustPolicy: no-downgrade`. |

**Verificación RD-0:** `npx react-doctor@latest --score -y` → **43** · `npm run lint` OK · las 3 reglas objetivo ausentes en `--verbose`.

### RD-1a — Botones con `type` explícito

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-06-08 |
| **Regla** | `react-doctor/button-has-type` (×70) |
| **Hallazgos** | 725 → **655** (−70) |
| **Score** | 43 (sin cambio; eran warnings, no errors) |

#### Qué se hizo

- **`src/components/ui/buttons/Button.tsx`** — default `type="button"` en el componente compartido (usado en modales, tablas, auth).
- **44 archivos con `<button>` nativo** — codemod `scripts/add-button-type.mjs` agrega `type="button"` en tags multilínea; botones que ya eran submit conservan `type="submit"` explícito en forms (`ExpandableEmailForm`, `ClienteFormModal`, onboarding, etc.).

#### Por qué importa

Sin `type`, un `<button>` dentro de un `<form>` se comporta como **submit** por defecto. Un click en “cerrar modal” o “mostrar contraseña” podía **enviar el formulario por accidente**.

**Verificación RD-1a:** regla `button-has-type` ausente en `--verbose` · `npm run lint` OK · codemod idempotente (0 archivos al re-ejecutar).

### RD-1b — Accesibilidad (teclado, elementos estáticos, labels)

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-06-08 |
| **Hallazgos** | 655 → **510** (−145) |
| **Score** | 43 → **44** |
| **Reglas cerradas** | `click-events-have-key-events` (×50), `no-static-element-interactions` (×2), `label-has-associated-control` (×14), `control-has-associated-label` (×5), `prefer-tag-over-role` (×3) |

#### Infra compartida

| Archivo | Cambio |
|---------|--------|
| `src/lib/a11y/keyboard.ts` | Helper `onEnterOrSpace()` para handlers de teclado |
| `src/components/ui/a11y/ModalScrim.tsx` | Backdrop de modal accesible (`<button>` con `aria-label`) |
| `scripts/fix-modal-scrim-a11y.mjs` | Codemod: 20 backdrops `div onClick` → scrim botón |
| `scripts/fix-a11y-labels-close.mjs` | Codemod parcial para `aria-label` / `htmlFor` |

#### Patrones aplicados

- **Modales:** backdrops interactivos como `<button type="button" aria-label="Cerrar">` en lugar de `div onClick` + `stopPropagation`.
- **Tarjetas clicables:** `ProductoCard`, `CuponCard` y selección de tipo en `CuponModalPaso1` → `<button>` nativo.
- **Navegación / perfil:** `SideBar`, `SideBarEncargado`, `Navbar`, `Hero`, `ConfigMenu`, `NotificacionCenter`, etc.
- **Labels:** prop `label` de `Input` / `FormInput` / `Select`; `htmlFor` + `id` en `<select>` y `<textarea>`; labels decorativos (solo lectura) → `<span>`.
- **Botones icono:** `aria-label="Cerrar"` en headers de modales sin texto visible.
- **Inputs fecha:** eliminado wrapper `div` con `role="button"` en `Input.tsx` / `FormInput.tsx` — el `<input type="date">` nativo basta.
- **`prefer-tag-over-role`:** logo landing y selección de estado en `UpdateEstadoCuponModal` → `<button>`; `RouteChunkFallback` → `<p aria-live="polite">`.

**Verificación RD-1b:** las 5 reglas de accesibilidad objetivo ausentes en `--verbose` · `npm run lint` OK · score **44** · **510** hallazgos totales.

### RD-2 — Performance (bundle, context, lookups, sort)

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-06-08 |
| **Hallazgos** | 510 → **460** (−50) |
| **Score** | 44 → **45** |
| **Reglas cerradas** | `use-lazy-motion` (×27), `jsx-no-constructed-context-values` (×3), `client-passive-event-listeners` (×1), `js-set-map-lookups` (×3), `js-hoist-intl` (×7), `js-tosorted-immutable` (×6) |

#### Qué se hizo

| Área | Cambio |
|------|--------|
| **Framer Motion** | `LazyMotion` + `domAnimation` en `src/app/provider.tsx`; codemod `scripts/migrate-lazy-motion.mjs` migra 27 archivos de `motion` → `m` |
| **Context providers** | `useMemo`/`useCallback` en `SideBarContext`, `UserSideBarContext`, `RegisterContext` |
| **Scroll landing** | `{ passive: true }` en listener de `useNavigation.ts` |
| **Lookups en loops** | `Set` en `useListUrlState` y `useNavigateBacks`; `Map` + `toSorted` en `DashboardDistribucionVisitas`; `startsWith` en `cookies.ts` |
| **Intl hoisting** | Formatters a nivel módulo en `utils.ts`, `formatters.ts`, dashboard metrics |
| **Sort inmutable** | `[...arr].sort()` → `arr.toSorted()` en hooks de listas y dashboard |

**Verificación RD-2:** reglas performance objetivo ausentes en `--verbose` · `npm run lint` OK · score **45** · **460** hallazgos totales.

### RD-3 — Patrones React / efectos (fase 1)

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho (fase 1 — modales, tablas, hooks compartidos) |
| **Fecha** | 2026-06-08 |
| **Hallazgos** | 460 → **401** (−59) |
| **Score** | 45 → **47** |
| **Reglas cerradas o muy reducidas** | `no-mirror-prop-effect`, `no-pass-live-state-to-parent`, `no-prop-callback-in-effect`, `query-mutation-missing-invalidation`, `nextjs-no-a-element`, `no-render-in-render`, `prefer-use-effect-event` |

#### Infra compartida

| Hook | Uso |
|------|-----|
| `useSyncPropValue` | Sincronizar estado local con props sin `useEffect` |
| `useAdjustOnOpen` | Reset de flags de cierre al abrir modales |
| `useOpenSession` | Contador de sesión para reset de formularios al abrir |
| `useAnimatedModal` | Refactor con `useReducer` (menos setState en cadena) |

#### Cambios principales

- **Tablas:** `DataTable` sorting controlado sin efecto; `CanjeTable`/`VentaTable` modales driven por URL (`searchParams.modal`)
- **Forms:** `ExpandableEmailForm`, `DashboardDateRange` sin mirror/derived effects
- **Modales:** eliminados `useEffect(() => setIsClosing(false))` en favor de `useAdjustOnOpen` / `useOpenSession`
- **Misc:** `Modal.tsx` con `useEffectEvent`; `OffMainContainer` usa `Link`; mutaciones de validación en `useCanjes` invalidan cache

**Pendiente RD-3b:** `no-adjust-state-on-prop-change` (×19), `no-event-handler` (×24), redirects cliente, modales restantes (`ConfirmDialog`, `CanjeModalPaso1`, etc.)

**Verificación RD-3:** `npm run lint` OK · score **47** · **401** hallazgos totales.

### RD-3b — Modales restantes + redirects cliente

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-06-08 |
| **Hallazgos** | 401 → **353** (−48) |
| **Score** | 47 → **49** |
| **Reglas cerradas** | `nextjs-no-client-side-redirect` (×9), `no-reset-all-state-on-prop-change` (×2); modales objetivo migrados a reset en render |

#### Infra compartida

| Hook / util | Uso |
|-------------|-----|
| `useResetOnOpenSession` | Ejecuta callback de reset al abrir modal (false→true) |
| `authRedirectTarget.ts` | Targets de redirect derivados sin `useEffect` |
| `redirect()` en render | Auth guards y login redirect (reemplaza `router.push` en effects) |

#### Modales migrados

- `ConfirmDialog` — reset `isDeleting` en render al cerrar
- `CanjeModalPaso1`, `VentaFormModal`, `CuponModalPaso2Promocion` — `useResetOnOpenSession`
- `CuponModalStep3Promocion`, `useProductFormModal`, `ClienteFormModal` — `useOpenSession` + reset key compuesto

#### Redirects migrados

- `useLoginRedirect`, `useRegisterStep1AuthGuard`, `useRoleProtect`, `useOnboardingHooks`, `useRegisterStep2Guard` — `redirect()` durante render
- `useRegisterStep2Form` / onboarding — sync provincia/localidad en render (sin effect)

**Pendiente RD-4:** `no-adjust-state-on-prop-change` (×5), `no-event-handler` (×10), dead code, resto performance.

**Verificación RD-3b:** `npm run lint` OK · score **49** · **353** hallazgos totales.

### RD-4 — Dead code + hooks restantes

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-06-08 |
| **Hallazgos** | 353 → **306** (−47) |
| **Score** | 49 → **54** |
| **Reglas cerradas** | `no-adjust-state-on-prop-change`, `no-event-handler`, `no-effect-event-in-deps`, `rules-of-hooks` (Modal), `rerender-state-only-in-handlers` (×3), `advanced-event-handler-refs` (pull-to-refresh) |

#### Hooks / patrones

- `useAnimatedLogo` — `useState(animationDelay === 0)` sin setState en effect
- `useCodigoGenerado` — eliminado effect de auto-generate (nunca usado con `true`)
- `useWelcomeMessage` — toast en render + `recentLogin` seteado en login
- `useSucursalesSlider` — `useMemo` + tick de shuffle (sin effect init)
- `CanjeTable` / `VentaTable` — refs para estado solo usado en handlers
- `usePullToRefresh` — handlers en ref estable para listeners

#### Dead code eliminado (auditado)

- `useCodigosPromocionPorNegocioSucursal.ts` (duplicado de `useCodigoGenerado`)
- `useNavigateBacks.ts`, `useRestaurantById.ts`, `useRoleProtect.ts`
- `stores/userProfile.ts`, `utils/cookies.ts`, `utils/registerValidations.ts`
- `hooks/RegisterLayout.tsx`, `components/SideBarStep2.tsx`
- `components/ConfigMenu.tsx`, `stores/useConfigStore.ts`

#### Otros

- `Modal.tsx` — `SIZE_CLASSES` a módulo, deps de `useEffectEvent` corregidas
- `showWelcomeToast` + flag `recentLogin` en `useAuthLogin`
- Fix TS build: `CardRest.tsx` handler tipado a `HTMLButtonElement`

**Pendiente RD-5:** `unused-file` (×67, muchos falsos positivos de entry graph), array keys, effect cleanup Hero, hydration, exports sueltos.

**Verificación RD-4:** `npm run lint` OK · score **54** · **306** hallazgos totales.

### RD-5 — Pulido final (en curso)

| Campo | Valor |
|-------|--------|
| **Estado** | ⏳ En curso |
| **Fecha** | 2026-06-08 |
| **Hallazgos** | 306 → **~240** (estimado tras batch 2) |
| **Score** | 54 → **70** |
| **Reglas cerradas / mejoradas** | `query-destructure-result` (×2), `no-derived-state`/`no-derived-state-effect` (useProductsCatalog), `nextjs-image-missing-sizes` (LoyaltySection ×6), `rendering-hydration-mismatch-time` (Dashboard), empty default props, dead code adicional, `styled-jsx` → globals, Hero effect cleanup, hooks hidratación (`useSyncExternalStore`) |

#### Infra CSS / animaciones

- `globals.css` — utilidades centralizadas: `.scrollbar-hide`, `.animate-bounce-slow`, animaciones modal/WhatsApp
- Eliminado `styled-jsx` en `not-found`, auth, landing modals, skeletons, forgot-password

#### Hidratación y efectos

- `useIsHydrated` / `useMediaQuery` → `useSyncExternalStore`
- `HomeLandingShell` — `suppressHydrationWarning` en copyright
- `BirthdayGiftModal` / `ConfettiPiece` — valores determinísticos (sin `Math.random` en render)
- `Hero.tsx` — effects con `setTimeout` consolidados + cleanup
- `Dashboard.tsx` — fecha con `suppressHydrationWarning`
- `ComercioDetailPageClient` — iframe con `sandbox` + formato compacto

#### Dead code eliminado (auditado)

- `useDashboardData.ts`, `data/dashboardData.ts`
- `StepHeader.tsx`, `ProgressIndicator.tsx`, `PWAInstallPrompt.tsx`
- `HomeLayout.tsx`, `HomeLanding.tsx` (re-export obsoleto)
- `useTiposProducto.ts`, `services/schemas/registerSchema.ts`
- `lib/a11y/keyboard.ts`, `data/staticData.js`, `utils/fallBackImage.tsx`

#### Hooks / queries

- `useProductos.ts` — destructuring de `useInfiniteQuery` / `useQuery` (cierra errors RD)
- `useProductsCatalog.ts` — reset de `visibleCount` en render (sin effects derivados)
- Empty defaults estables: `ClienteFormModal`, `CuponModalPaso2Promocion`
- `DashboardSecondaryMetrics` — variantes framer-motion a scope de módulo

#### Array keys (parcial)

- `RecentSales`, `Footer`, `AboutUs`, `HistorialTarjetaModal` — keys estables

**Pendiente RD-5:** score objetivo 100; `unused-file` (×55 FP entry graph), array keys restantes (~10), `no-cascading-set-state` (Hero/AboutUs), `prefer-module-scope-static-value`, giant components, React 19 deprecated APIs, circular dep `types/domain/canje.ts`.

**Verificación RD-5 (parcial):** `npm run lint` OK · `npm run build` OK · score **70**.

#### RD-5a — Mecánico de bajo riesgo ✅

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-06-08 |
| **Score** | 70 → **71** |

**Array keys estables:** DorsoCard, StatCard, StatCardLong, PieChart, SimpleChart, ConfiguracionGaleriaCard, TablePagination, About, Beneficios, VisualComparisonSection, ProductFeed, OffMainContainer, PromocionesClient, historiales perfil, Footer/AboutUs/HistorialTarjetaModal (batch previo).

**`prefer-module-scope-static-value`:** CARDS_DATA (About), BENEFITS_DATA, FEATURE_CARDS, SOCIAL_LINKS, FILLER_ITEMS, NAV/HERO/METRICS variants, ButtonGlass class maps, EXPLOSION_COLORS, useHeroAnimations (variantes a módulo).

**`prefer-module-scope-pure-function` (batch):** formatMetricNumber, formatearFecha/Hora tarjeta (DorsoCard), formatCanjeTime (RecentSales), getNotificationColor/Icon, goBackInHistory (not-found).

**`rendering-svg-precision`:** RETENTION_RING_PATH en DashboardSecondaryMetrics.

**Verificación RD-5a:** `npm run lint` OK · `npm run build` OK · score **71**.

**Siguiente:** RD-5b (patrones React / effects / useReducer).

#### RD-5b — Patrones React / bugs ✅

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-06-08 |
| **Score** | 71 → **76** |

**Catálogo / data flow**
- `useProductos` — filtros controlados (`controlledSearch`, `controlledCategory`)
- `useProductsCatalog` — sin effects `setSearch`/`setCategory` (cierra `no-pass-data-to-parent`)

**Effects → reducer / derivación**
- `Hero` — `useReducer` + effects separados por sección (sin cascading setState)
- `AuthContent` — `useReducer` para flujo verify/reset password
- `useComercioEncargado` — `useReducer` para data/loading/error
- `RegisterStep1Container` — verificación derivada de `authGuard` (sin effect de sync)

**Hidratación / init state**
- `MenuBottom`, `HomeLandingClient` — `useIsHydrated`
- `InitialLoadingScreen` — sin mount-only `setIsMounted`
- `AboutUs/PhoneMockup` — `useMediaQuery('(min-width: 1024px)')` (nuevo export en hook)
- `useRestaurants`, `useUsuarios` — migrados a `useQuery`

**Otros**
- `useDashboardMetrics` — `withTokenRetry` con guard antes de `authStateReady`
- `ButtonWhp` — timers en ref (sin state solo en handlers)
- `AboutUs` — removido `will-change` permanente

**Verificación RD-5b:** `npm run lint` OK · `npm run build` OK · score **76**.

**Siguiente:** RD-5c (dead code estricto + entry graph Next.js).

#### RD-5c — Dead code estricto + entry graph ✅

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-06-08 |
| **Score** | 76 → **77** |

**Entry graph Knip**
- `knip.json` — entry `src/actions/**`, `src/lib/server/**` (server actions + queries RSC)

**Ciclo de tipos**
- `types/domain/tarjeta.ts` — `Tarjeta`, `TipoCanje` extraídos; `canje.ts` ↔ `codigos.ts` sin circular dep

**Archivos eliminados (~45)** — dashboard legacy (StatCard, PieChart, useDashboard, skeletons viejos), landing/auth huérfanos, fetch API sin imports (`clientesFetch`, `codigosFetch`, `productosFetch`, `api/index`), hooks muertos (`useRestaurants`, `useUsuarios`, `usePullToRefresh`, `useRestaurantUser`), tipos barrel duplicados (`credential`, `modal`, `TipoCodigo`), modales/skeletons sin entry

**Exports / deps**
- Batch `unused-export`: fetch helpers, formatters, queryConfig internals, server queries, modals internos, RegisterContext types
- `Dashboard.tsx` — bloque legacy comentado eliminado
- Removidos `js-cookie`, `react-responsive` (sin uso tras `useMediaQuery` nativo)

**Verificación RD-5c:** `npm run lint` OK · `npm run build` OK · score **77** · `unused-file` / `unused-export` / `circular-dependency` / `unused-dependency` **0** en `--verbose`.

**Siguiente:** RD-5d (`no-giant-component` ×15, pure functions restantes).

#### RD-5d — Pure functions + giant components ✅

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-06-08 |
| **Score** | 77 → **78** |

**`prefer-module-scope-pure-function` (×22 → 0)**
- Nuevo `src/utils/imageUrl.ts` — helpers compartidos (validación URL, siglas, fechas promo, labels canje/encargado, etc.)
- Refactors en SafeImage, Section, MarcaSlider*, CardRest, modals, hooks (`useToast` exporta `showToast` a módulo)

**`no-giant-component` (×15 → 0)**
- **SideBar / SideBarEncargado / Hero** — subcomponentes (`SideBarDesktop`, `SideBarMobile`, `HeroDesktop`, `HeroMobile`, etc.)
- **CanjeTable / CuponTable** — `*Toolbar`, `useCanjeTableFlow`, `CanjeTableOverlays`, `useCuponTableFlow`, `CuponTableModals`, constantes en archivos dedicados
- **Modals** — subcarpetas (`canje-paso2/`, `cupon-step3-promocion/`, `birthday-gift/`, etc.)
- **Pages user** — headers/list sections extraídos (Promociones, Perfil, HistorialCanjes, HistorialTarjeta)
- **CallToAction** — `CallToActionBackground` + `CallToActionContent`

**`no-multi-comp` Product.tsx**
- `ProductPromocional.tsx` + `ProductCanje.tsx` separados

**Verificación RD-5d:** `npm run lint` OK · `npm run build` OK · score **78** · issues **78 → ~45** en verbose.

**Siguiente:** RD-5e (React 19 APIs: `forwardRef` → ref prop, `useContext` → `use()`).

#### RD-5e — React 19 APIs ✅

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-06-08 |
| **Score** | **78** (sin cambio numérico) |
| **Regla cerrada** | `no-react19-deprecated-apis` (×9 → **0**) |
| **Issues verbose** | ~45 → **35** |

**`forwardRef` → ref prop (×3)**
- `src/components/ui/inputs/Input.tsx` — `ref` en `InputProps`, componente función normal
- `src/components/ui/inputs/FormInput.tsx` — mismo patrón
- `src/components/ui/inputs/Select.tsx` — `export function Select({ ref, ... })`

**`useContext` → `use()` (×6 hooks)**
- `src/context/AuthContext.tsx` — `useAuth()`
- `src/context/RegisterContext.tsx` — `useRegister()`
- `src/context/SideBarContext.tsx` — `useSidebar()`
- `src/context/UserSideBarContext.tsx` — `useUserSidebar()`
- `src/lib/client/InitialDataContext.tsx` — `useInitialData()`
- `src/lib/client/UserSearchParamsContext.tsx` — `useUserSearchParams()` / `useUserSearchParamsOptional()`

**Verificación RD-5e:** `npm run lint` OK · `npm run build` OK · score **78** · `no-react19-deprecated-apis` **0** en verbose.

**Siguiente:** RD-5f (boolean props ×9, `prefer-useReducer`, fonts, animaciones, `only-export-components`, etc.).

#### RD-5f — Dead exports + column actions + deps ⏳ (parcial)

| Campo | Valor |
|-------|--------|
| **Estado** | ⏳ En curso |
| **Fecha** | 2026-06-08 |
| **Score** | 78 → **80** |
| **Issues verbose** | 35 → **28** |

**Batch 1 (quick wins)**
- `deslop/unused-export` (×3 → **0**): `showToast`, `benefitPrefixForNom`, `normalizeProductNameForCodNom` — export removido (uso interno)
- `deslop/unused-dependency` (×1 → **0**): removido `swiper` de `package.json`
- `only-export-components` (×3 → **0**): `ProductoActions.tsx`, `CuponActions.tsx` extraídos; barrel `dashboard/skeletons.tsx` eliminado (import directo a `features/dashboard/skeletons`)

**Verificación batch 1:** `npm run lint` OK · `npm run build` OK · score **80**.

#### RD-5f — Boolean props + bugs + performance ✅

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-06-08 |
| **Score** | 80 → **100** |
| **Issues verbose** | 28 → **0** |

**Bugs / seguridad**
- `exhaustive-deps` — `CuponPuntosComponent`, `ButtonWhp` (effect simplificado)
- `no-cascading-set-state` / `no-derived-state` — `AboutUs` (`AnimatedCounter`), `InitialLoadingScreen`
- `iframe-missing-sandbox` — mapa reemplazado por link externo a Google Maps en `ComercioDetailPageClient`
- `nextjs-no-font-link` — removidos preconnect a Google Fonts (ya usa `next/font`)
- `async-defer-await` — `useRegisterEmailVerification` (guard sync antes de `reload()`)

**Performance**
- `rerender-lazy-ref-init` — `AuthContext` (`processingUsersRef`)
- `rendering-usetransition-loading` — `useWhp` (operación sync, sin loading state)
- `no-usememo-simple-expression` — `useProductsCatalog`
- `no-inline-bounce-easing` — `animate-float-gentle` en `not-found` + `globals.css`
- `no-scale-from-zero` (×5) — birthday/confetti components

**`no-many-boolean-props` (×9 → 0)**
- Objetos agrupados: `CanjeOverlayUi`, `CuponTableAsyncUi`, `LoginPageStatus`/`LoginFormUi`, `RegisterFormUi`, `ModalTransition`/`ProductFormMode`/`ProductFormBusyState`, `ConfirmacionVentaModal.visibility`
- Variantes explícitas: `LoginEmailForm`, `RegisterEmailForm`, `EmailCredentialFields` (reemplaza `ExpandableEmailForm`)

**`prefer-useReducer`**
- `benefitFormState.ts` + `useReducer` en `CuponModalStep3Promocion`

**Verificación RD-5f:** `npm run lint` OK · `npm run build` OK · score **100** · issues **0** en verbose.

#### RD-5g — Cierre score 100 ✅

| Campo | Valor |
|-------|--------|
| **Estado** | ✅ Hecho |
| **Fecha** | 2026-06-08 |
| **Score final** | **100 / 100** |

**Últimos 3 fixes (80 → 100)**
- `ButtonWhp` — effect sin ref en cleanup
- `useRegisterEmailVerification` — `reload()` fuera del bloque con early-return sync
- `benefitFormState` — `initialBenefitFormState` sin export

**Verificación RD-5g:** `npm run lint` OK · `npm run build` OK · `npx react-doctor@latest --score -y` → **100** · `--verbose` → **0 issues**.

---

**Fase 0:** cookie `loopin_token`/`loopin_meta`, `/api/auth/session`, middleware, `serverFetch`, `createServerPage`, sin `sessionStorage` auth.

**Fase 1:** `/promociones`, `/res/productos?searchParams`, `/res/dashboard` con prefetch server.

**Fases 2–3:** todas las rutas `(user)/*` y `/res/*` en RSC + `InitialDataProvider` + hooks con `initialData`.

**Fase 4:** Server Actions canjes/cupones cliente/producto foto; redirects auth; `PRODUCTION_RUNBOOK.md`; cleanup `ProtectedRoute`.

**Fase 5 (deuda fina):**

- Validaciones canje encargado → `validarCodigoClienteAction` / `validarCodigoPromocionAction`
- `/res/canjes` prefetch encargado + promoción + puntos en paralelo
- `createTarjetaAction` (cliente) + `updateSucursalPhotoAction` (encargado)
- Tags `canjes-promocion` / `canjes-puntos` en `CACHE_TAGS` + `updateTag` en mutaciones

**Fase 6 (searchParams ↔ estado de listas encargado):**

- Hook `useListUrlState` + `parseListSearchParamsFromUrl` (cliente/servidor alineados)
- RSC: `/res/productos`, `/res/ventas`, `/res/clientes`, `/res/canjes`, `/res/codigos` leen `searchParams` y pasan `listParams` al cliente
- Hooks: `useProductos`, `useVentas`, `useClientes`, `useCanjes`, `useCupones` con `syncUrl` / `initialListParams`
- Params por ruta: comunes `page`, `limit`, `search`, `sort`, `order`; `activos` (clientes); `vista` + `modal` (canjes); `tab`, `estadoPromo`, `estadoPuntos` (códigos); `modal=nueva-venta` (ventas)
- Clientes: query server con paginación (`getClientesEncargado` + `listParams`)

**Fase 7 (cliente + ventas server + landing RSC):**

- `UserSearchParamsProvider` + params URL en `/home`, `/explorar`, `/comercios`, `/comercios/[name]`, `/cupones`, `/perfil/historial-canjes`, `/promociones`
- Params cliente: `search`, `nameOrder`, `categoria`, `sortPoints`, `tab`
- Ventas: `getVentasEncargado(token, listParams)` envía query al API; fallback paginación en capa Next si el backend no devuelve `paginacion`
- Landing `/`: `HomeLandingShell` (RSC) + `HomeLandingClient` (GSAP); metadata en `page.tsx`

**Verificación:** `npm run build` OK — rutas `(user)/*` y `/res/*` dinámicas (`ƒ`); `/` estática con shell RSC en HTML.

**Migración server + refactor:** cerrada. Sin pendientes bloqueantes.

### Pulido post-migración (2026-05-19)

- Logs debug eliminados en ventas (`useVentas`, `VentaService`, `VentaColumns`)
- Hooks migrados a `useInitialData` desde `InitialDataContext`
- `any` removido en forgot-password (`FirebaseError`)
- Tests unitarios: `parseListSearchParams`, `offsetPagination`, `parseUserCatalogParams`, `useListUrlState`
- `npm run verify` = lint + build + test; CI en `.github/workflows/ci.yml`
- Lint 0 errors / 0 warnings; filtros cliente unificados en URL (`useSearchStore` eliminado)
- **Proxy Next 16:** `src/middleware.ts` → `src/proxy.ts` (`export function proxy`)
- **E2E Playwright:** `e2e/auth.spec.ts`, `e2e/url-sync.spec.ts` — smoke auth/roles/URL

---

## Métricas (objetivo del plan)

| Métrica | Antes | Actual | Objetivo |
|---------|-------|--------|----------|
| Conflictos merge | 13+ | 0 | 0 |
| `localStorage` token | Sí | No | No |
| `any` en auth | Sí | No (auth) | 0 global |
| `any` en `src/` (TS) | ~20 | 0 (solo Zod `.any()`) | 0 |
| CSP página | Parcial | Headers globales | Completa |
| GA inline | Sí | `@next/third-parties` | Oficial / CSP OK |

---

*Última actualización: 2026-06-08 — Fase RD-0 … RD-4 (React Doctor). Refactor Fases 0–5 + migración server Fases 0–7 completadas. Ver [README.md](./README.md).*

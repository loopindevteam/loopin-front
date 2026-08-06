# Plan de pulido pre-merge — `design-system-migration` → `test`

> Generado a partir de una auditoría de 5 frentes (duplicación, seguridad, malas prácticas,
> componentes largos, performance) sobre `src/` completo — esta rama tiene 994 archivos
> modificados contra `main` (89 commits) más ~195 archivos con cambios sin commitear al momento
> de auditar, así que el análisis fue por inspección de código, no diff línea por línea.
>
> Este documento es la fuente de verdad de progreso. **Si otra sesión retoma este trabajo,
> empezar por acá**: leer el estado de cada ítem antes de tocar código, no repetir el análisis.

## Cómo usar este documento

- `[ ]` no empezado · `[~]` en progreso / diferido con razón explícita · `[x]` hecho y verificado.
- Un ítem solo se marca `[x]` cuando pasó el ciclo de verificación estándar (abajo) — no antes.
- Si se decide **no** atacar un ítem ahora (riesgo/alcance no justifica hacerlo en este pase), se
  marca `[~]` con la razón — nunca se deja sin decisión ni sin nota.
- Cada ítem tiene su propia sección "Progreso" que se va completando a medida que se avanza —
  no reemplazar lo ya escrito, **agregar** entradas nuevas con fecha si se retoma en otra sesión.

## Ciclo de verificación estándar (correr después de cada ítem, antes de tildarlo)

```bash
npx eslint <archivos tocados>          # 0 errores nuevos (warnings preexistentes OK)
pnpm run test                          # comparar contra baseline
pnpm run build                         # si el build ya estaba roto por WIP ajeno, anotarlo y no bloquear el ítem por eso
```

**Baseline al momento de escribir este plan** (2026-08-05): lint ~125-134 problemas / 14 errores
preexistentes no relacionados; tests 61/64 suites, 280/281 tests (3 fallos e2e-en-jest
preexistentes, no causados por este plan); build roto por archivos WIP del usuario ajenos a este
plan (imports de `react-native` sin resolver en Turbopack — no es responsabilidad de este audit,
no bloquear ítems por este error específico, pero si un ítem introduce un error de build NUEVO y
distinto, sí hay que pararse a arreglarlo).

**Baseline actualizado** (2026-08-05, tras completar P0-P3 y corregir el drift de
`generateUsername.test.ts` — ver P0.1 y "Estado final" al pie): tests **65 suites / 62 passed,
283 tests / 282 passed** (3 fallos e2e-en-jest preexistentes, sin relación con este plan). Usar
este número, no el original de arriba, para comparar de acá en más.

**Disciplina de commits**: este repo tiene muchos archivos con cambios sin commitear que NO son
de este plan (trabajo en paralelo del usuario). Nunca `git add -A`. Agregar solo los archivos
específicos tocados por cada ítem al commitear.

---

## Resumen de progreso

| Tier | Ítems | Hechos | Diferidos | Pendientes |
|------|-------|--------|-----------|------------|
| P0 — Crítico | 2 | 2 | 0 | 0 |
| P1 — Alto impacto estructural | 6 | 5 | 0 | 1 |
| P2 — Medio | 8 | 8 | 0 | 0 |
| P3 — Bajo / limpieza | 13 | 11 | 2 | 0 |
| **Total** | **29** | **26** | **2** | **1** |

**Audit cerrado para merge** (2026-08-05): 26 `[x]` hechos y verificados, 2 `[~]` diferidos a
propósito (P3.4 naming, P3.5 `CuponTableModalsProps`), **1 pendiente de follow-up: P1.2**
(z-index no-modal — ver sección y "Estado final"). El riesgo real de z-index entre modales ya
quedó resuelto en P1.1; lo que queda de P1.2 es consistencia, no un blocker de merge.

---

## P0 — Crítico (mayor impacto real medible, atacar primero)

### [x] P0.1 — `AuthContext` re-renderiza toda la app en cada cambio del store de auth

- **Dimensión**: Performance (HIGH — el hallazgo de mayor impacto de toda la auditoría)
- **Archivos**: `src/context/AuthContext.tsx:21`, `src/hooks/auth/useAuthState.ts:53-75`
- **Qué pasa**: `AuthContext.tsx:21` hace `const store = useAuthStore();` sin selector →
  `AuthProvider` re-renderiza en CUALQUIER cambio de CUALQUIER campo del store (incluso campos
  internos no expuestos por el contexto). Encima, `useAuthContextValue` (`useAuthState.ts:53`)
  retorna un object literal nuevo en cada ejecución, sin `useMemo` — la referencia del `value`
  de `AuthContext.Provider` cambia siempre, así que los 18 consumidores de `useAuth()` en la app
  re-renderizan aunque nada relevante haya cambiado.
- **Plan concreto** (dos pasos, el primero es el de mejor relación impacto/riesgo):
  1. **Bajo riesgo, alto impacto**: envolver el `return {...}` de `useAuthContextValue` en
     `useMemo`, con dependencias = todos los campos seleccionados + las funciones recibidas por
     parámetro. Esto estabiliza la referencia del `value` del Provider — React deja de
     re-renderizar consumidores cuando `AuthProvider` re-renderiza por una razón no relacionada,
     sin tocar nada más. Es un cambio autocontenido en un solo archivo.
  2. **Riesgo medio, opcional/follow-up**: revisar si `AuthContext.tsx:21` realmente necesita el
     store completo reactivo, o si alcanza con acciones (`useAuthStore.getState()`, no reactivo)
     para lo que consumen `useAuthFirebaseUser`/`useAuthLogin`/`useAuthLogout`/etc. Esto requiere
     leer cada uno de esos 6 hooks (`src/hooks/auth/*.ts`) para confirmar si usan `store` dentro
     de efectos/render (necesitan reactividad) o solo dentro de handlers (no la necesitan). NO
     hacer este paso sin leer los 6 hooks primero — es el sistema de auth de toda la app, un
     error acá es grave.
- **Verificación específica**: además del ciclo estándar, probar manualmente (o con test si
  existe) que login/logout/onboarding/refresh de sesión siguen funcionando — es lógica de auth,
  no solo estilo.
- **Progreso** (2026-08-05): Hecho el **paso 1** (memoizar `useAuthContextValue` en
  `useAuthState.ts` — todo el `return` envuelto en `useMemo` con deps = campos seleccionados +
  las 6 funciones, que ya vienen de `useCallback` en sus hooks de origen, así que la
  memoización es efectiva de verdad, no solo cosmética). Lint/typecheck limpios, tests en
  baseline. **Paso 2 (tocar `AuthContext.tsx:21`) diferido deliberadamente**: el paso 1 ya
  resuelve el síntoma externo (consumidores no re-renderizan más por cambios no relacionados,
  porque la referencia del `value` del Provider ahora es estable). Tocar el
  `useAuthStore()` sin selector de `AuthContext.tsx:21` requiere leer los 6 hooks de
  `src/hooks/auth/*.ts` para confirmar si usan `store` reactivamente o solo en handlers —
  no se hizo en este pase por relación riesgo/beneficio marginal baja una vez resuelto el paso
  1. Si se retoma: empezar leyendo esos 6 hooks antes de tocar nada.
  **Bonus no planeado**: al tocar este archivo se detectó que `UPDATE_LOADING`/`_lastUpdate`
  (P3.3) era código muerto verificable (`setState({type:'UPDATE_LOADING'})` nunca se llama en
  todo el repo) — se resolvió P3.3 de una vez acá mismo, ver esa sección.
  **Hallazgo de baseline nuevo, no causado por este cambio**: `pnpm run test` ahora muestra
  65 suites (antes 64) con una falla nueva pre-existente no relacionada:
  `src/lib/auth/__tests__/generateUsername.test.ts` — `encargadoManagerFormSchema` rechaza
  `usu_username` con Zod (`Unrecognized key`), drift entre el schema y el test. No es de auth
  context, no se tocó en su momento — anotado como hallazgo suelto, no estaba en ningún ítem de
  este plan porque no estaba en la auditoría original.
  **Actualización (2026-08-05, sesión posterior)**: corregido a pedido del usuario. Causa raíz:
  `src/types/domain/encargado-register.ts` — `encargadoManagerFormSchema` hacía
  `.omit({ tyc_version: true, usu_username: true })` sobre `managerRegistrationRequestSchema`
  (que es `.strict()`), y no volvía a agregar `usu_username` en el `.extend()`. Pero el form real
  de step2 (`useEncargadoManagerUsername.ts`) SÍ necesita `usu_username` como campo del form
  (`watch`/`setValue` sobre `EncargadoManagerFormValues`) para auto-generarlo con
  `generateUsernameFromName` — de hecho esto coincidía exactamente con el error preexistente de
  `tsc` en `useEncargadoManagerUsername.ts` ("usu_username" no asignable) que aparecía en la
  auditoría de performance/tsc. Eran el mismo bug visto desde dos lados (un test que falla en
  runtime, un tipo que falla en compile-time). **Fix**: cambiar el `.omit()` para que solo omita
  `tyc_version` (que sí es server-computed, se agrega recién en `useEncargadoRegisterSubmit.ts`
  antes de enviar) y deje pasar `usu_username` heredado del schema base
  (`z.string().trim().min(1)`), sin necesidad de re-declararlo en el `.extend()`. Un cambio de
  una línea. Verificado: `npx eslint` limpio en los 4 archivos relacionados (schema + los 3 hooks
  de `register/encargado/`); `npx tsc --noEmit` sobre todo el proyecto — el error de
  `useEncargadoManagerUsername.ts` desapareció, cero errores nuevos, el resto de los errores
  preexistentes (no relacionados) siguen igual; `pnpm run test` → **65 suites, 62 passed** (antes
  61) y **283 tests, 282 passed** (antes 281) — la única falla que se sumó a este plan quedó
  resuelta. Quedan las mismas 3 fallas de siempre (specs e2e corriendo bajo jest, sin relación,
  ver nota de baseline al principio del documento). **Este es el nuevo baseline de test de aquí
  en más: 65 suites / 62 passed, 283 tests / 282 passed.**

### [x] P0.2 — `useComercioEncargado.ts` reimplementa caché/dedup a mano en paralelo a React Query

- **Dimensión**: Malas prácticas + riesgo de performance/inconsistencia
- **Archivos**: `src/hooks/useComercioEncargado.ts` (líneas 13-152)
- **Qué pasa**: en vez de usar React Query (que el resto de la app ya usa, incluidos los
  dashboards de admin), este hook arma su propio sistema: `sharedFetch` a nivel de módulo para
  dedup, caché en `localStorage`, un `useReducer`, y un bus de eventos `CustomEvent` global
  (`COMERCIO_LOADED_EVENT`) para sincronizar entre instancias del hook. Es una segunda fuente de
  verdad de caché, frágil y sin invalidación automática coordinada con el resto del cache de
  queries.
- **Plan concreto**: migrar a `useQuery` con una `queryKey` estable (p. ej.
  `['comercio-encargado', encargadoId]`), `staleTime` acorde (ver `STALE_CATALOG` u otro preset
  ya usado en `src/lib/react-query/queryConfig.ts`), eliminar `sharedFetch`, el `useReducer`
  manual, el bus de eventos y la caché de `localStorage`. Revisar TODOS los consumidores de este
  hook antes de tocarlo (`grep -rn "useComercioEncargado" src`) para no romper su contrato de
  retorno.
- **Progreso** (2026-08-05): reescrito completo con `useQuery` (`queryKey:
  ['comercio-encargado']`, `staleTime: STALE_DEFAULT`, `enabled` = mismo gate que antes
  — `isAuthenticated && userRole === 'encargado' && !!token` —, `initialData` desde
  `clientInitial?.comercioEncargado?.sucursal` para preservar el prefetch SSR). Se eliminó por
  completo: `sharedFetch` a nivel de módulo, el `useReducer`, el bus de eventos
  `CustomEvent`/`COMERCIO_LOADED_EVENT` (confirmado sin otros usos en el repo antes de
  borrarlo), y el caché en `localStorage`. `clearComercioData` ahora hace
  `queryClient.removeQueries(...)` en vez de `localStorage.removeItem`. **Contrato de retorno
  sin cambios** (`comercioData`, `loading`, `error`, `refetchComercio`, `clearComercioData`) —
  verificado con `tsc --noEmit` que los 4 consumidores (`ConfiguracionNegocioPanel.tsx`,
  `AccountStatusStripContainer.tsx`, `useCommerceEditFlow.ts`, `useEncargadoNav.tsx`) siguen
  tipando sin cambios de código en ellos. De paso se resolvió `getComecioByEncargado` en
  `src/api/restaurantesFetch.ts` (try/catch + chequeo de `response.ok`, ver P3.1) porque hacía
  falta que la función tire un error de verdad para que `useQuery` lo capture en su `error`.
  **Efecto colateral: esto resuelve P3.13 también** — sin `localStorage` ya no hay nada que
  "olvidarse" de limpiar en logout (ver esa sección). Lint/typecheck/tests verificados, build no
  empeoró (el error de build sigue siendo el mismo, ajeno, de `react-native` sin resolver).

---

## P1 — Alto impacto estructural

### [x] P1.1 — 6 modales reimplementan el overlay a mano en vez de `ModalShell`

- **Dimensión**: Duplicación + consistencia (incluye un bug de z-index real)
- **Archivos**: `src/components/auth/DniConfirmModal.tsx:36-64`,
  `src/components/business/plan/PlanUpgradeRequiredDialog.tsx:40-64`,
  `src/components/business/terminos/LegalDocumentsModal.tsx:34-58`,
  `src/components/features/admin/moderation/AdminDecisionModal.tsx:60-84`,
  `src/components/features/admin/moderation/AdminRequestDetailModal.tsx:87-111`,
  `src/components/auth/EmailVerificationModal.tsx:25`
- **Qué pasa**: cada uno reimplementa el `fixed inset-0` overlay, el botón de cierre, el
  z-index y las clases de transición de opacity/scale/translate a mano, en vez de usar
  `src/components/modals/ModalShell.tsx` (ya usado por 15+ modales). Los z-index no coinciden
  entre sí (`z-[10000]`/`z-[10001]`/`z-9999`), lo que puede causar que un modal quede detrás de
  otro en flujos anidados.
- **Plan concreto**: migrar uno por uno a `<ModalShell>`, empezando por `DniConfirmModal.tsx`
  (el más sensible — parte del flujo de registro de encargado) y `EmailVerificationModal.tsx`
  (ya el más simple, buen primer caso de prueba). Para cada uno: confirmar que `ModalShell`
  soporta el tamaño/contenido que necesita (`size="sm"|"md"`), migrar, correr el ciclo de
  verificación, probar el flujo real (abrir/cerrar/confirmar) antes de pasar al siguiente.
- **Progreso** (2026-08-05): las 6 migradas. `EmailVerificationModal.tsx`,
  `DniConfirmModal.tsx`, `PlanUpgradeRequiredDialog.tsx`, `AdminDecisionModal.tsx`,
  `AdminRequestDetailModal.tsx` → `<ModalShell>`. `LegalDocumentsModal.tsx` → `<ModalScrim>`
  directamente (no `ModalShell`): tiene layout header/body/footer edge-to-edge con un iframe,
  no encaja con el padding uniforme que asume `ModalShell`; forzarlo hubiera significado
  agregarle a `ModalShell` una variante "sin padding" solo para un consumidor — no se justificó.
  `ModalScrim` es el primitivo que `ModalShell` ya usa por dentro, así que igual se deduplicó el
  overlay/scrim manual.
  **Extensiones a `ModalShell.tsx` (afectan a sus 15+ consumidores existentes, ambas con
  default que preserva el comportamiento anterior — verificado que nada rompe)**:
  1. Nuevo `size="lg"` (`max-w-2xl`) — lo necesitó `AdminRequestDetailModal.tsx` (grilla de
     campos + imagen, no entra en `md`).
  2. Nuevo prop opcional `closeOnEscape` (default `true`), pasado a su `useModalA11y` interno
     — lo necesitó `AdminDecisionModal.tsx` (no debe poder cerrarse con Escape mientras hay un
     submit en curso, ese comportamiento existía en el original y se hubiera perdido silenciosamente
     sin este cambio).
  De paso, en `AdminRequestDetailModal.tsx` se cambió el ícono X inline (`<svg>` a mano) por
  `<X>` de lucide (ya se importaba lucide en el archivo) y el badge ámbar +
  `text-red-600` sueltos por los tokens `--lp-color-warning-*`/`--lp-color-danger` — mismo
  patrón de token-consistency que el resto de esta auditoría. Lint/typecheck/tests verificados
  en cada uno de los 6 antes de pasar al siguiente.

### [ ] P1.2 — z-index sin escala centralizada (**PENDIENTE** — follow-up post-merge)

- **Dimensión**: Malas prácticas (acoplado a P1.1 — la parte modal ya quedó resuelta ahí)
- **Estado**: **pendiente**. No bloquea el merge de este audit. Parte modal hecha vía P1.1;
  remanente de capas no-modal / escala local sin implementar.
- **Archivos pendientes**: `ui/LoadingScreen.tsx`, `SideBarMobile.tsx`, `landing/Navbar.tsx`,
  `app/layout.tsx` (toast), `CredentialCardFace.tsx` (ojo: `zIndex: 30` es stacking local de
  card, no capa global — probablemente no migrar), `ConfirmacionVentaModal.tsx`,
  `FlowModalShell.tsx` (+ consumidores con `zClass` hardcodeado: `9996`/`9998`/`9999`/`10001`).
- **Qué pasa**: valores `z-[9999]`, `z-[9898]`, `z-[9899]`, `z-[10000]`, `z-[10001]`, `z-[100]`,
  `z-[1000]`, `z-[90]`, `zIndex: 100000`, `zIndex: 30` repartidos sin escala documentada.
  El design system define `--lp-z-base/sticky/dropdown/overlay/modal/toast` en
  `lp-tokens.generated.css` / `loopin-design-system/foundations/tokens.css` pero **no adoptarlos
  tal cual**.
- **Decisión de diseño (cerrada 2026-08-05)**: opción **(b) escala local en este repo**.
  No tocar `loopin-design-system` en el follow-up de este audit. Los tokens `--lp-z-*` valen
  `0/20/40/60/70/80`; el DOM real de la app usa ~`9896–10001` (chrome/modales) y `100000`
  (toast). Mapear 1:1 a los tokens actuales pondría modales (`z-70`) detrás del sidebar
  (`z-9999`) — regresión. Cuando se retome: crear constantes TS o custom properties propias
  (p. ej. sticky/overlay ~9900, modal ~10000, toast ~100000), migrar los archivos de arriba,
  **sin** usar `--lp-z-*` hasta que el design system reescale foundations (cambio cross-repo
  aparte).
- **Progreso** (2026-08-05): **resuelto para los modales vía P1.1** — `ModalShell`/
  `ModalScrim` unifican en `z-[10000]`; ya no hay pelea `9999`/`10001` entre modales
  migrados. Remanente listado arriba **no migrado** — queda como único ítem pendiente del
  plan. Confirmado: ningún archivo de `src` consume `--lp-z-*` hoy (solo la definición
  generada).

### [x] P1.3 — `useCanjes.ts` (842 líneas) — god-hook, dividir

- **Dimensión**: Componente largo
- **Archivo**: `src/hooks/useCanjes.ts`
- **Qué pasa**: fetchea 5 recursos independientes (canjes encargado/promocion/puntos/cliente +
  historial tarjeta), cada uno con su query, más 2 mutations de validación, 3 mutations de
  canje, unificación manual de datos y lógica completa de tabla/paginación/sync de URL — todo
  en un archivo, para lo que en realidad son 4 vistas separadas.
- **Plan concreto**: dividir en `useCanjesQueries` (las 5 `useQuery` + unificación),
  `useCanjeValidacion` (mutations `validar*` + estado de validación), `useCanjeMutations` (las 3
  mutations `canjear*` + invalidación), y dejar `useCanjes` como composición delgada de los tres
  que arma el `tableConfig`. Antes de mover código: `grep -rn "useCanjes" src` para relevar TODOS
  los consumidores y confirmar qué partes del hook usa cada uno (puede que no todos necesiten
  las 5 queries — la separación puede revelar que algunos componentes solo necesitaban un
  subconjunto).
- **Progreso** (2026-08-05): releví los 3 consumidores reales (`HistorialCanjesPageClient.tsx`
  solo usa `canjesCliente`/`loadingCliente`/`errorCliente`; `CuponPuntosComponent.tsx` solo usa
  `canjearCodigoPuntos`/`isCanjeandoPuntos`; `CanjeTable.tsx` es el único que usa el `tableConfig`
  completo + validación + mutations de cliente/promocion). Confirmado por grep: **ninguno de los
  3 pasa `tarjetaId`** a `useCanjes`, así que la 5ta query (`historial-tarjeta`) estaba
  100% muerta (`enabled: enabled && !!tarjetaId` siempre `false`) — es un duplicado inerte de la
  query real que usa el hook independiente `useHistorialTarjeta.ts` (mismo queryKey, service
  distinto). Se eliminó por completo esa query y todo lo que dependía de `tarjetaId`
  (`historialTarjeta`, `loadingTarjeta`, `errorTarjeta`, `refreshTarjeta`, la invalidación
  condicional de `historial-tarjeta` dentro de `canjePuntosMutation`) — no es una regresión,
  nunca se ejecutaba.
  - Dividido en 3 archivos nuevos + el orquestador:
    - `src/hooks/useCanjesQueries.ts` — las 4 queries reales, unificación a `CanjeUnificado[]`,
      `tableConfig`, paginación/sorting/search vía URL, refresh por vista, `estadisticas`,
      `canjeService`. Se preservó tal cual el comportamiento (posiblemente no intencional, no
      tocado) de que la vista `'cliente'` en `canjesUnificados` arma sus filas desde
      `canjesEncargado`, no desde `canjesCliente` — así se comportaba el original, documentado
      inline con un comentario para que no se lea como bug nuevo.
    - `src/hooks/useCanjeValidacion.ts` — mutations `validarCodigoCliente`/`validarCodigoPromocion`
      + estado de validación, sin dependencia de queries ni `tipoVista`. Agregué
      `clearDatosValidacionCliente`/`clearDatosValidacionPromocion` (antes solo existía el
      `resetValidaciones` que limpia ambos) para que `useCanjeMutations` pueda limpiar solo la
      validación correspondiente al canje que tuvo éxito, sin acoplar los dos hooks por closure.
    - `src/hooks/useCanjeMutations.ts` — las 3 mutations `canjear*`, recibe `tipoVista` (para
      invalidar solo la query activa, igual que el original) y los dos callbacks opcionales de
      arriba.
    - `src/hooks/useCanjes.ts` — quedó en ~30 líneas: llama a los 3 hooks y hace spread del
      resultado. Contrato público (`UseCanjesConfig`/`UseCanjesReturn`) sin cambios de forma
      salvo la eliminación de los campos muertos de arriba (nadie los leía).
  - Único cambio de comportamiento: `CanjeTableProps extends UseCanjesConfig` en
    `CanjeTable.tsx` ya no acepta (inofensivamente) un `tarjetaId` que nunca se pasaba.
  - Verificado: `npx eslint`/`npx tsc --noEmit` limpios en los 4 archivos y en los 3 consumidores
    (`CanjeTable.tsx`, `CuponPuntosComponent.tsx`, `HistorialCanjesPageClient.tsx`), `pnpm run
    test` → mismo baseline (61/65 suites, 281/283 tests).

### [x] P1.4 — `useProductos.ts` (705 líneas) — god-hook, dividir

- **Dimensión**: Componente largo
- **Archivo**: `src/hooks/useProductos.ts`
- **Qué pasa**: maneja 3 modos de fetch no relacionados (`general` catálogo infinito, `sucursal`
  tabla de encargado, `by_sucursal_id` catálogo de cliente), más funciones de
  sort/search/filter/paginate hechas a mano que YA duplican lógica centralizada en
  `applyClientListParams`/`filterApiPageLocal`, más 3 mutations CRUD.
- **Plan concreto**: dividir en `useProductosCatalog` (general/by_sucursal_id, infinite query),
  `useProductosSucursal` (tabla de encargado + syncUrl), `useProductoMutations`
  (create/update/delete). Las funciones locales `applySearch/applyFilters/applySorting/
  applyPagination` se mueven a un módulo puro (sin hook) y se verifica si ya existe equivalente
  en `applyClientListParams`/`filterApiPageLocal` antes de duplicar — si existe, usar ese en vez
  de portar la versión local.
- **Progreso** (2026-08-05): releví los 4 consumidores reales por grep + lectura completa:
  `useProductsCatalog.ts` (mode `general`/`by_sucursal_id`, catálogo cliente — no usa mutations
  ni `setLimite/goNext/goPrev/setSorting`), `ProductoTable.tsx` (mode `sucursal` con `syncUrl`,
  usa tabla + mutations, no usa `setCategory/setSucursalFilter/getProductoById`),
  `CuponTable.tsx` (mode `sucursal` **sin** `syncUrl`, solo lee `tableConfig` — nada de
  mutations/paginación/sorting), `ExplorarPageClient.tsx` (solo importa la constante
  `CATALOG_LIMITE`, no llama al hook).
  - Dividido en 3 hooks independientes + el orquestador:
    - `src/hooks/useProductosCatalogQuery.ts` — modes `general` (infinite query con cursor) y
      `by_sucursal_id` (`fetchAllProductos` + filtro por `neg_id`/`suc_id`), sin `syncUrl` en
      ningún caso (confirmado: ningún consumidor pasa `syncUrl` con estos modes). Incluye
      `applySearch/applyFilters/applySorting` locales — **no** se reemplazaron por
      `applyClientListParams`/`filterApiPageLocal` porque esos operan sobre `ListSearchParams`
      del lado servidor/URL y estos dos modes nunca sincronizan con la URL (usan
      `controlledSearch`/`controlledCategory` en cambio) — portar la lógica hubiera sido un
      cambio de comportamiento, no una limpieza. Exporta `CATALOG_LIMITE` (reexportado también
      desde `useProductos.ts` para no romper los 2 imports externos de la constante).
    - `src/hooks/useProductosSucursalQuery.ts` — mode `sucursal`, con las dos variantes reales
      (`syncUrl` true vía `filterApiPageLocal` para `ProductoTable`, `syncUrl` false con
      paginación local para `CuponTable`). Acá si ya usaba `filterApiPageLocal` en el original;
      se mantuvo igual.
    - `src/hooks/useProductoMutations.ts` — `createProducto`/`updateProducto`/`deleteProducto`,
      con el mismo guard `mode !== 'sucursal' → throw` que tenía el original (recibe `mode` por
      config, default `'sucursal'`). Exporta `ProductoUpdateData` (reexportado desde
      `useProductos.ts`, único import externo real en `ProductoTable.tsx`).
    - `src/hooks/useProductos.ts` — quedó en ~80 líneas: monta los 3 hooks (ambas queries
      siempre montadas, cada una gatea su propio `useQuery`/`useInfiniteQuery` con `enabled`
      según `mode` — así se comportaba el original, que también montaba `useInfiniteQuery` +
      `useQuery` en simultáneo con `enabled` mutuamente excluyentes) y arma el objeto de retorno
      según `mode`.
  - **Hallazgo de código muerto, no corregido en este pase** (fuera de alcance de "dividir el
    hook", documentado para quien lo quiera atacar después): el branch de paginación local
    "clásica" (`applyPagination` con `pagination.page/limit`, líneas ~405-420 del original) solo
    corre cuando `mode === 'sucursal'` Y `syncUrl === false` — es decir, únicamente el caso de
    `CuponTable.tsx`, que en la práctica solo lee `tableConfig.data`/`.loading` para un selector
    de productos, sin exponer nunca `setLimite`/`goNext`/`goPrev` al usuario — así que esa rama
    de paginación nunca se ejerce realmente, solo la de "traer todo y no paginar". No se tocó
    (no es evidencia tan contundente como el `tarjetaId` de P1.3, podría ser deliberado como red
    de seguridad de la API pública del hook).
  - Verificado: `npx eslint` limpio en los 4 archivos nuevos/tocados y en los 4 consumidores;
    `npx tsc --noEmit` **sobre todo el proyecto** sin ningún error nuevo (los errores
    preexistentes que aparecen — `OnboardingPageClient.tsx`, tests de `useModalA11y`/
    `useUserProfile`/`canje.service`, `useEncargadoManagerUsername.ts` — no tocan ninguno de
    estos archivos, confirmado por grep sobre la salida completa); `pnpm run test` → mismo
    baseline (61/65 suites, 281/283 tests). No se hizo QA visual en navegador (requiere login);
    la verificación se apoyó en que el contrato de retorno de cada modo es idéntico al original
    campo por campo, confirmado por `tsc` contra los call sites reales.

### [x] P1.5 — `useCupones.ts` (623 líneas) — god-hook, dividir

- **Dimensión**: Componente largo
- **Archivo**: `src/hooks/useCupones.ts`
- **Qué pasa**: mismo patrón que P1.3 pero para 2 tipos de entidad (promocional/puntos): queries
  duales, unificación, table config, 5 mutations (create x2, update, delete stub, updateEstado).
- **Plan concreto**: extraer `useCuponMutations` (create/update/delete/updateEstado) y mover la
  unificación promocional/puntos → `CuponView` a una función pura `unifyCupones` (ya existe
  `lib/lists/unifyCupones.ts` para helpers de categoría/búsqueda — el mapeo debería vivir ahí
  también), dejando un hook orquestador más delgado.
- **Progreso** (2026-08-05): único consumidor (`CuponTable.tsx`), así que a diferencia de P1.3/
  P1.4 acá no hubo que relevar subconjuntos por consumidor — el split fue puramente por
  responsabilidad.
  - **Hallazgo mayor**: `cuponesUnificados` (la unión promocional+puntos → `CuponView[]`) y el
    filtro por `tipoVista` estaban **reimplementados inline, duplicando exactamente**
    `unifyCupones()`/`filterCuponesByTipo()` que ya existían en `src/lib/lists/unifyCupones.ts`
    — el propio archivo del que `useCupones.ts` ya importaba `cuponCategoryId`/
    `cuponSearchFields`. No hacía falta "mover" la lógica (como sugería el plan original): ya
    estaba movida y sin usar. Se borró la duplicación inline (~35 líneas) y se llamó a las
    funciones existentes directamente.
  - `src/hooks/useCuponMutations.ts` (NUEVO) — las 5 mutations (`createCuponPromocion`/
    `createCuponPuntos`/`updateCupon`/`deleteCupon`/`updateEstadoCupon`, las últimas dos siguen
    siendo stubs que tiran `Endpoint no implementado`, igual que el original — no se tocó esa
    lógica). Recibe `estadoPromocionalState`/`estadoPuntosState` para las keys de invalidación,
    igual que el original.
  - `src/hooks/useCupones.ts` — de 623 a 473 líneas: quedan las 2 queries, la unificación
    (ahora una llamada a `unifyCupones`, no una reimplementación), `tableConfig`, callbacks de
    paginación/sorting/search/vista/estado (todos atados a `syncUrl`/URL, igual que el
    original), y la composición de `useCuponMutations`. Es menos drástico que P1.3/P1.4 (473
    líneas sigue siendo grande) porque las 2 queries + `tableConfig` de un solo consumidor no
    tenían un eje de división limpio adicional sin inventar una abstracción — se priorizó
    eliminar la duplicación real por sobre trocear más el archivo.
  - Verificado: `npx eslint` limpio en ambos archivos y en `CuponTable.tsx`; `npx tsc --noEmit`
    sin errores nuevos; `pnpm run test` → mismo baseline (61/65 suites, 281/283 tests).

### [x] P1.6 — `ProductoTable.tsx` (420 líneas) — mezcla fetch + lógica de negocio + JSX

- **Dimensión**: Componente largo (violación container/view)
- **Archivo**: `src/components/features/products/ProductoTable.tsx`
- **Qué pasa**: fetchea vía `useProductos`, tiene ~150 líneas de lógica de negocio
  (`handleFormSubmit` con validación/coerción campo por campo para create vs. edit,
  `handlePublishRequest`/`handleConfirmPublish`/`handlePublishError` con ramificación de
  límite de plan y errores de dominio) y ~200 líneas de JSX, todo en un archivo.
- **Plan concreto**: extraer un `useProductoTableFlow` (mismo patrón que ya existe
  `useCuponTableFlow.ts` — usarlo de referencia directa) con el estado de modales, el submit
  handler y el flujo de publicación. Dejar `ProductoTable.tsx` como vista que solo conecta la
  salida del hook con `DataTable`/modales.
- **Progreso** (2026-08-05): usé `useCuponTableFlow.ts` como referencia directa, tal como decía
  el plan. Diferencia de diseño consciente respecto a esa referencia: `useCuponTableFlow` recibe
  sus mutations como parámetros (vienen de `useCupones`, llamado por el padre) pero NO recibe
  `usePublishProduct()`/`useToast()` como parámetros — los llama internamente. Repliqué ese
  mismo criterio acá: `createProducto`/`updateProducto`/`deleteProducto`/`refresh` (de
  `useProductos`, llamado por `ProductoTable.tsx`) se pasan como parámetros del hook; pero
  `usePublishProduct()` y `useToast()` se llaman **dentro** de `useProductoTableFlow`, porque
  son datos/mutations dedicados exclusivamente a este flujo (no builders de tabla como
  `categorias`/`canManageBusiness`/`productLimitGate`, que sí se quedaron en la vista porque
  solo alimentan `columns`, ningún handler del flow los usa).
  - `src/components/features/products/useProductoTableFlow.ts` (NUEVO, 283 líneas) — estado de
    los 3 modales (form/delete/publish), `selectedProducto`/`publishTargetId`, y todos los
    handlers (`handleCreate/Edit/Delete/PublishRequest/ConfirmPublish/FormSubmit/ConfirmDelete/
    CloseFormModal/CloseDeleteDialog/ClosePublishDialog/Refresh`). `handleFormSubmit` se copió
    tal cual (la coerción de campos ahí es genuinamente necesaria, no cosmética). Único cambio
    real de comportamiento: el `onClose` inline del `ConfirmDialog` de publicación
    (`() => { setIsPublishDialogOpen(false); setPublishTargetId(null); if (!isFormModalOpen)
    setSelectedProducto(null); }`) se extrajo a `handleClosePublishDialog`, con la misma lógica
    exacta vía `setSelectedProducto((prev) => (isFormModalOpen ? prev : null))`.
  - `src/components/features/products/ProductoTable.tsx` — de 420 a 186 líneas. Solo llama
    `useProductos`/`useCategorias`/`useEncargadoCapabilities`/`usePlanLimitGate`/
    `useProductoTableFlow`, arma `columns` y renderiza `DataTable` + 3 modales conectados a
    `flow.*`.
  - Verificado: `npx eslint` limpio en ambos archivos; `npx tsc --noEmit` **sobre todo el
    proyecto** — mismo set de errores preexistentes que antes de tocar nada (diff línea por
    línea contra la corrida de referencia de P1.4, sin cambios); `pnpm run test` → mismo
    baseline (61/65 suites, 281/283 tests). No se hizo QA visual en navegador (requiere login a
    `/res/productos` como encargado) — igual que P1.3-P1.5, la verificación se apoyó en
    preservar el código de los handlers línea por línea y en `tsc` contra el único call site.

---

## P2 — Medio

### [x] P2.1 — `isAdherida()` ignora el `Set` memoizado que tiene al lado

- **Dimensión**: Performance (arreglo rápido y seguro)
- **Archivo**: `src/hooks/useSucursales.ts:181-198`
- **Qué pasa**: `sucursalesAdheridasSet` (líneas 181-189) ya es un `Set` para lookup O(1), pero
  `isAdherida` (191-198) hace un `.some()` lineal en vez de usar el Set. Se llama una vez por
  card renderizada dentro de un `.map()` en `ExplorarPageClient.tsx:138`.
- **Plan concreto**: cambiar `isAdherida` para consultar `sucursalesAdheridasSet.has(...)` con
  la misma clave usada al construir el Set. Cambio de una función, bajo riesgo.
- **Progreso** (2026-08-05): el Set existente solo indexaba por `suc_id` (no por `suc_id` +
  `neg_id`, que es lo que `isAdherida` realmente compara), así que no era un swap directo — se
  hubiera perdido el chequeo de `neg_id` y producido falsos positivos. Se agregó un segundo
  Set interno (`sucursalNegocioKeysSet`, claves compuestas `"sucId-negId"`) sin tocar el
  `sucursalesAdheridasSet` original (queda igual, expuesto en el tipo de retorno del hook, sin
  otros consumidores directos pero no se le cambió el contrato por las dudas). `isAdherida`
  ahora es O(1). Lint/typecheck limpios.

### [x] P2.2 — `invalidateQueries` redundante al elegir un comercio

- **Dimensión**: Performance (arreglo rápido y seguro)
- **Archivo**: `src/hooks/useProductsCatalog.ts:73-77`
- **Qué pasa**: al cambiar `restauranteSeleccionado`, se llama `invalidateQueries({queryKey:
  ['productos']})` — pero cambiar a modo `by_sucursal_id` ya cambia la queryKey usada en
  `useProductos.ts:234-244`, lo que React Query trata como query nueva y refetchea solo. El
  `invalidateQueries` es un fetch extra innecesario y de paso invalida el cache del catálogo
  `general` sin necesidad.
- **Plan concreto**: eliminar la llamada a `invalidateQueries` en ese efecto; confirmar que el
  cambio de queryKey por sí solo dispara el fetch esperado al cambiar de comercio (probar
  manualmente el flujo de selección de comercio en `/explorar` o donde aplique).
- **Progreso** (2026-08-05): confirmado en `useProductos.ts:234-244` que el modo
  `by_sucursal_id` arma la queryKey con `[config.negocioId, config.sucursalId]` — cambia sola
  al cambiar de comercio, React Query la trata como query nueva. Se eliminó el `useEffect`
  completo (y `queryClient`/`useQueryClient`/`useEffect` que quedaron sin uso). Lint/typecheck
  limpios. **Pendiente**: no se probó manualmente el flujo de selección de comercio en el
  navegador (sin herramienta de browser en esta sesión) — recomendado antes de mergear.

### [x] P2.3 — Formateo de fechas triplicado con locales inconsistentes

- **Dimensión**: Duplicación (riesgo real de datos mostrados distinto según pantalla)
- **Archivos**: `src/utils/utils.ts:8-30` (formatters centralizados, locale `es-ES` por
  default), `src/components/DorsoCard.tsx:6-12` (`formatearFechaTarjeta`, locale `es-AR` local),
  `src/utils/imageUrl.ts:44-67` (`formatPromoDate`/`formatPromoDateLong`/`formatProfileDate`,
  más variantes `es-AR` locales)
- **Plan concreto**: decidir UN locale (`es-AR` es el correcto para esta app — confirmar contra
  el resto de la app antes de asumir), consolidar todas las variantes de formato de fecha en
  `src/utils/utils.ts`, hacer que `DorsoCard.tsx` y `imageUrl.ts` importen de ahí en vez de
  redefinir. Revisar cada call site tras el cambio para confirmar que el formato visual no
  cambió de forma inesperada donde no correspondía.
- **Progreso** (2026-08-05): la inconsistencia real era más fina de lo que decía el resumen del
  audit — DENTRO de `utils.ts` mismo, `formatDate`/`formatDateTime` ya defaulteaban a `es-AR`,
  pero `formatDateShort`/`formatTime` defaulteaban a `es-ES` (inconsistencia entre funciones
  hermanas del mismo archivo, no solo entre archivos). Corregidos ambos defaults a `es-AR`. Su
  único consumidor externo (`HistorialTarjetaTransactionList.tsx`) llama a ambas sin pasar
  locale explícito, así que dependía 100% del default — este cambio si afecta su output
  (antes es-ES, ahora es-AR; mismo orden día/mes/año en ambos locales así que el cambio visual
  es mínimo/nulo en la práctica, pero ahora es explícito y correcto).
  `DorsoCard.tsx`: sus 2 funciones locales (`formatearFechaTarjeta`/`formatearHoraTarjeta`) eran
  duplicados EXACTOS de `formatDateShort`/`formatTime` (mismo formato, mismo locale `es-AR`) —
  reemplazadas por los imports de `utils.ts`, las locales se borraron.
  `imageUrl.ts`: `formatProfileDate` usaba `toLocaleDateString('es-AR')` sin opciones (formato
  "default" del engine, no tan garantizado como un options object explícito) — ahora delega en
  `formatDate` de `utils.ts`. **No se movieron físicamente** `formatPromoDate`/
  `formatPromoDateLong` a `utils.ts` — ya estaban en `es-AR` (sin el riesgo de drift que
  motivó este ítem) y tienen formatos genuinamente distintos (datetime combinado, forma larga
  con manipulación de string) que no son duplicados de nada en `utils.ts` — moverlos sería
  reorganización de archivo, no una corrección de bug, y no se justificó en este pase. Si se
  quiere consolidar TODO el formateo de fecha en un solo archivo por prolijidad, queda como
  mejora futura. Lint/typecheck/tests verificados.

### [x] P2.4 — Formateo de moneda/puntos disperso, sin locale consistente

- **Dimensión**: Duplicación
- **Archivos**: al menos 10 call sites con `.toLocaleString(...)` ad-hoc — algunos con
  `'es-AR'` explícito (`HistorialTarjetaPageClient.tsx:86,112,123,129`, `CredencialRest.tsx:34`),
  otros sin locale (`CanjeColumn.tsx:152`, `ProductColumns.tsx:130`) — más dos formatters ya
  existentes y no reutilizados (`src/utils/utils.ts:156`,
  `src/lib/business/plan/formatPlanPrice.ts:9-18`)
- **Plan concreto**: crear (o consolidar en uno existente) un único `formatPoints`/
  `formatCurrency` en `src/utils/utils.ts`, reemplazar los ~10 call sites uno por uno,
  verificando visualmente que el número mostrado no cambia donde ya estaba bien.
- **Progreso** (2026-08-05): `formatPuntos` (ya existente) fuerza 2 decimales — no servía como
  reemplazo directo para estos call sites, que muestran saldos/conteos ENTEROS (usarlo hubiera
  cambiado "1000" → "1000,00", un cambio de formato no pedido). Se agregó
  `formatPuntosEnteros` (mismo separador de miles es-AR, sin forzar decimales — exactamente lo
  que ya hacían los call sites "correctos"). Migrados los 6 call sites reales: los 4 que ya
  tenían `'es-AR'` explícito (`HistorialTarjetaPageClient.tsx` x3, `CredencialRest.tsx`) y los
  2 que no tenían locale (`ProductColumns.tsx`, `CanjeColumn.tsx`) — estos últimos eran el
  riesgo real (formato de miles dependiente del locale default del entorno, no fijo).
  **Hallazgo incidental**: al tocar `CanjeColumn.tsx:152`, resultó estar dentro de un bloque
  entero comentado (líneas 128-176, una columna `puntos_trans` completa, con su propio comentario
  diciendo "borrar columna PUNTOS" — o sea que hasta el propio comentario decía que había que
  eliminarlo). Se borró el bloque completo — mismo tipo de deuda que P3.2, encontrado de
  casualidad acá. `formatPlanPrice.ts`'s `formatCurrency` (moneda, no puntos) **no se tocó** —
  es un concepto distinto (dinero, no puntos) con su propio locale/currency dinámico
  (`plan.pla_moneda`), no es candidato a fusionarse con `formatPuntosEnteros`. Lint/typecheck/
  tests verificados.

### [x] P2.5 — `SucursalApiResponse` definida dos veces con formas incompatibles

- **Dimensión**: Duplicación / seguridad de tipos
- **Archivos**: `src/lib/server/queries/sucursales.ts:8-11` (`{sucursales, mensaje?}`) vs.
  `src/api/endpoints/sucursal.ts:11-14` (`{sucursal, sucursales, mensaje}`, distinto)
- **Plan concreto**: revisar qué forma realmente devuelve el backend en cada endpoint (no
  asumir — puede que ambas formas sean correctas para endpoints DISTINTOS y el problema sea solo
  el nombre compartido). Si son el mismo endpoint: unificar en `src/types/domain/sucursal.ts` y
  actualizar ambos call sites. Si son endpoints distintos: renombrar uno para que no colisione
  (p. ej. `SucursalListResponse` vs `SucursalDetailResponse`).
- **Progreso** (2026-08-05): confirmado que NO son el mismo tipo real — `sucursal.ts` (client,
  exportado) es una forma "todo en uno" reusada para 3 endpoints distintos (2 de lista + 1 de
  detalle, `SucursalService` completo), mientras que `sucursales.ts` (server, privado) modela
  específicamente los 2 endpoints de lista que usa ese archivo. No hay colisión de compilación
  (son interfaces de módulos distintos, TS no las mezcla), pero sí de nombre/confusión al
  buscar. Renombré la privada de `sucursales.ts` a `SucursalListApiResponse` — más precisa
  además (nunca tuvo el campo `sucursal` singular que la otra sí carga sin usar en 2 de sus 3
  endpoints). **No se tocó** `SucursalApiResponse` de `sucursal.ts` — separar sus 3 usos en
  tipos propios (`SucursalListResponse`/`SucursalDetailResponse`) sería la mejora real de fondo,
  pero es un cambio más grande (toca `SucursalService` completo) que excede "arreglar el
  choque de nombres" — anotado como posible mejora futura, no atacado ahora.

### [x] P2.6 — Estado vacío "no se encontraron comercios" duplicado

- **Dimensión**: Duplicación (arreglo rápido)
- **Archivos**: `src/app/(user)/comercios/ComerciosPageClient.tsx:110-116`,
  `src/app/(user)/explorar/ExplorarPageClient.tsx:156-171`, componente compartido ya existente
  `src/components/ui/EmptyState.tsx` (usado por `CardCuponContainer.tsx:25`)
- **Plan concreto**: reemplazar ambos bloques por `<EmptyState>`, pasando el mismo mensaje
  condicional (`searchTerm` vs. filtro de categoría vs. sin resultados) como prop.
- **Progreso** (2026-08-05): ambos migrados a `<EmptyState icon={Store} message={...}>`.
  `ExplorarPageClient.tsx` tenía un `<svg>` inline a mano en vez de un ícono lucide — se
  reemplazó por el mismo `Store` que ya usaba `ComerciosPageClient.tsx`, y se sacó el título
  "No hay comercios disponibles" redundante (el propio mensaje ya lo dice). **No se tocó** el
  primer estado vacío de `ComerciosPageClient.tsx` (cero comercios adheridos, con CTA a
  `/explorar`) — `EmptyState` no soporta título+subtítulo+CTA, y forzarlo hubiera sido scope
  creep sobre un componente compartido para un caso de uso que no pidió esto. Lint/typecheck
  limpios.

### [x] P2.7 — `AuthContent.tsx` (343 líneas) mezcla dos flujos de Firebase no relacionados

- **Dimensión**: Componente largo
- **Archivo**: `src/app/auth/AuthContent.tsx`
- **Qué pasa**: un componente maneja `verifyEmail` y `resetPassword` con un reducer compartido y
  JSX ramificado por switch sobre `status` Y `mode` a la vez (`getStatusIcon`/
  `getStatusMessage`).
- **Plan concreto**: separar en `VerifyEmailContent`/`ResetPasswordContent`, o un
  `useAuthActionFlow(mode)` que devuelva el estado por modo, con `AuthContent` reducido a un
  router simple según `mode`.
- **Progreso** (2026-08-05): dividido en 9 archivos chicos en `src/app/auth/`:
  - `authFlowTypes.ts` — tipo `AuthFlowStatus` compartido.
  - `useVerifyEmailFlow.ts` — hook con el `useState`+`useEffect` que llama `applyActionCode`.
  - `useResetPasswordFlow.ts` — hook con el `useReducer`+`useEffect` que llama
    `verifyPasswordResetCode`/`confirmPasswordReset`, incluye `submit`/`setPassword`/
    `togglePassword`.
  - `AuthStatusIcon.tsx` — el switch de ícono por `status` (no dependía de `mode`, se compartía
    tal cual).
  - `AuthResultActions.tsx` — los botones de `done`/`error` (idénticos en ambos flujos, no
    dependían de `mode` tampoco).
  - `AuthActionShell.tsx` — cromo visual compartido (logo, tarjeta, blobs, "volver al inicio").
  - `VerifyEmailContent.tsx` / `ResetPasswordContent.tsx` — el JSX y mensaje específico de cada
    modo, cada uno usando su propio hook.
  - `AuthContent.tsx` — quedó en ~50 líneas, es un router puro por `mode` (`verifyEmail` /
    `resetPassword` / fallback "sin acción").
  - Único consumidor (`AuthPageClient.tsx`) no cambió — `AuthContent` sigue siendo default
    export sin props.
  - **Cambio de comportamiento deliberado (edge case no alcanzable en la práctica)**: el
    original, si `mode` traía un valor distinto de `verifyEmail`/`resetPassword` (nunca ocurre —
    Firebase solo linkea esos dos), quedaba con un spinner infinito ("Verificando enlace...") sin
    salida. La nueva versión enruta cualquier `mode` no reconocido al mismo fallback "sin acción"
    que el caso `!mode`. Es un arreglo incidental de un bug muerto, no una regresión de un flujo
    real.
  - **Diferencia visual menor aceptada**: al separar el bloque de botones done/error del botón
    "volver al inicio" en dos `div` distintos (antes vivían en el mismo contenedor
    `flex-col space-y-4`), en el estado transitorio `idle`/`processing` (spinner, sin botones)
    puede haber ~16px extra de margen antes de "volver al inicio" que antes no estaban. Es un
    estado de paso de menos de un segundo mientras Firebase resuelve el código, no se consideró
    que justifique una abstracción de layout más compleja para evitarlo.
  - Verificado: `npx eslint` limpio en los 9 archivos, `npx tsc --noEmit` sin errores en ninguno,
    `pnpm run test` → 61/65 suites, 281/283 tests (mismo baseline arrastrado, mismas 4 fallas
    preexistentes no relacionadas).

### [x] P2.8 — `AdminNavProvider.tsx` / `EncargadoNavProvider.tsx` idénticos

- **Dimensión**: Duplicación (arreglo rápido)
- **Archivos**: `src/components/layouts/admin/AdminNavProvider.tsx:1-23`,
  `src/components/layouts/encargado/EncargadoNavProvider.tsx:1-23`
- **Plan concreto**: extraer un factory genérico `createNavContext<T>(useNavHook, name)` en un
  archivo compartido (p. ej. `src/lib/createNavContext.ts`), usarlo desde ambos.
- **Progreso** (2026-08-05): creado `src/lib/createNavContext.tsx` (`.tsx` porque el Provider
  que arma tiene JSX). Recibe el hook de datos y el mensaje de error exacto (para no perder el
  texto original de cada uno), devuelve `{ Provider, useNavContext }`. Ambos archivos ahora son
  ~10 líneas cada uno. Los nombres de tipo internos (`AdminNavContextValue`/
  `EncargadoNavContextValue`) no estaban exportados y no se usaban en ningún otro lado —
  confirmado con grep antes de sacarlos. Lint/typecheck limpios.

---

## P3 — Bajo / limpieza

### [x] P3.1 — Falta try/catch en un par de fetchers de la capa API

- **Dimensión**: Malas prácticas
- **Archivos**: `src/api/restaurantesFetch.ts:3-13` (`getComecioByEncargado`),
  `src/api/tarjetasFetch.ts:4-8` (`getAllTarjetas`)
- **Plan concreto**: envolver en try/catch + `logger.error`, igual que el resto de funciones en
  esos mismos archivos (usar `usuariosFetch.ts` como referencia de patrón).
- **Progreso** (2026-08-05): `getComecioByEncargado` arreglado como parte de P0.2 (necesitaba
  tirar error de verdad para que `useQuery` lo capture). `getAllTarjetas` arreglado igual
  (try/catch + chequeo `response.ok`, mismo mensaje de error que `deleteTarjetaByUser` en el
  mismo archivo). Confirmado antes de tocarlo que su único consumidor
  (`useTarjetasStore.ts:fetchTarjetasByCliente`) ya tenía try/catch propio, así que hacerlo
  throw de verdad es seguro, no rompe nada. Lint/typecheck limpios.

### [x] P3.2 — Código muerto

- **Dimensión**: Malas prácticas
- **Archivos**: `src/components/features/products/ProductColumns.tsx:145,208-221` (columna
  comentada + comentario de debug), `src/utils/emaiValidator.ts:1-9,46-52` (const sin usar +
  bloque comentado; de paso, el archivo tiene un typo en el nombre: `emai` → `email`)
- **Plan concreto**: eliminar el código comentado. Para el archivo con typo: decidir si renombrar
  (`emaiValidator.ts` → `emailValidator.ts`, actualizar imports) o dejarlo si el costo de tocar
  todos los imports no se justifica en este pase — anotar la decisión acá.
- **Progreso** (2026-08-05): `ProductColumns.tsx` — sacado el comentario de debug y la columna
  `cat_tip_nom` comentada entera. `emaiValidator.ts` — sacado `_PUBLIC_EMAIL_DOMAINS` (sin uso)
  y el bloque comentado que lo referenciaba. **Se renombró el archivo** (`git mv` →
  `emailValidator.ts`): solo tenía 1 consumidor (`useRegisterStep1Form.ts`), costo bajo,
  confirmado con grep que no queda ninguna referencia al nombre viejo. Lint/typecheck limpios.

### [x] P3.3 — `_lastUpdate` hack en `useAuthStore.ts` para forzar re-render

- **Dimensión**: Malas prácticas (relacionado con P0.1 — resolver después de ese, puede dejar de
  ser necesario)
- **Archivo**: `src/stores/useAuthStore.ts:12,76-86`
- **Plan concreto**: una vez resuelto P0.1, confirmar si `UPDATE_LOADING`/`_lastUpdate` sigue
  siendo necesario. Si el problema real era un selector mal armado en otro componente (que P0.1
  no necesariamente arregla, ya que son cosas distintas), identificar ESE selector y arreglarlo
  ahí en vez de mantener este parche.
- **Progreso** (2026-08-05): confirmado código muerto real — `grep -rn "UPDATE_LOADING" src`
  mostraba solo la definición del tipo y los `if`/pattern-match que lo manejaban, CERO llamadas
  reales a `setState({type: 'UPDATE_LOADING'})` en todo el repo. Se eliminó por completo: el
  variant del union `AuthState`, la rama especial en `setState` (`useAuthStore.ts`), y las dos
  referencias en comparaciones `===` (`useAuthStore.ts:156`, `useAuthState.ts`). Lint/typecheck
  limpios, tests en baseline (ver nota completa en P0.1, se hizo en el mismo pase).

### [~] P3.4 — Inconsistencia de nombres: `Sucursal` / `restaurante` / `comercio` / `negocio` (CERRADO — diferido)

- **Dimensión**: Malas prácticas
- **Archivos**: tipo `Sucursal` (`src/types/sucursal.ts`), usado como `restaurante`/
  `restauranteSeleccionado` en `useRestaurantStore.ts`/`useRestaurantSeleccionado.ts`, como
  `comercio`/`comercioData` en `useComercioEncargado.ts`, fetch en `restaurantesFetch.ts`, campo
  `neg_id` como "negocio" — 4 vocabularios para un concepto.
- **Cierre** (2026-08-05): **diferido a propósito, no pendiente.** Renombrar tocaría 100+
  archivos (`sucursal` dominante en ~104), alto riesgo / bajo beneficio inmediato. Si se encara
  en el futuro: rama dedicada solo a rename + revisión manual por call site, sin mezclar
  cambios funcionales. No se tocó ningún nombre en este plan.

### [~] P3.5 — `CuponTableModalsProps` con 26 props planos (CERRADO — diferido)

- **Dimensión**: Malas prácticas
- **Archivo**: `src/components/features/coupons/CuponTableModals.tsx:31-59`
- **Cierre** (2026-08-05): **diferido a propósito, no pendiente.** Los ~26 props mapean 1:1 a
  los 8 modales que renderiza el componente — no es prop-drilling por capas intermedias.
  Forzar Context/reducer implicaría rearmar `useCuponTableFlow` sin beneficio claro. Reconsiderar
  solo si se agregan más modales y el conteo sigue creciendo.

### [x] P3.6 — Comparaciones `===` repetidas de strings de estado de suscripción

- **Dimensión**: Malas prácticas (arreglo rápido)
- **Archivo**: `src/components/business/plan/SubscriptionStatusPanel.tsx:155-173`
- **Plan concreto**: extraer sets/lookup nombrados (p. ej. `ACTIVE_LIKE_STATUSES`) para los 7
  estados comparados inline.
- **Progreso** (2026-08-05): extraídos `ACTIVE_LIKE_STATUSES` (`active`/`grace_period`/
  `paused`, para `canCancel`) y `SYNCABLE_STATUSES` (`pending_checkout`/`grace_period`/
  `payment_failed`/`error`, para `canSync`) como `ReadonlySet<SubscriptionStatus>` a nivel de
  módulo. No se tocó `statusTone()` — es un switch legítimo mapeando status→color, no la misma
  clase de duplicación que flagueó el audit. Lint/typecheck limpios.

### [x] P3.7 — `[...codigos].reverse().map()` sin memoizar

- **Dimensión**: Performance (arreglo rápido)
- **Archivo**: `src/components/features/coupons/CardCuponContainer.tsx:30`
- **Plan concreto**: envolver en `useMemo` con dependencia `[codigos]`.
- **Progreso** (2026-08-05): hecho, `codigosReversed = useMemo(() => [...codigos].reverse(),
  [codigos])`. Lint/typecheck limpios.

### [x] P3.8 — `InitialDataProvider` recibe object literal sin memoizar desde Client Components

- **Dimensión**: Performance (bajo impacto actual, mismo antipatrón que P0.1 a menor escala)
- **Archivos**: `src/app/(user)/home/HomePageClient.tsx:47-59`,
  `src/app/(encargado)/res/canjes/CanjesPageClient.tsx:78-84`
- **Plan concreto**: envolver el objeto pasado a `<InitialDataProvider value={...}>` en
  `useMemo`.
- **Progreso** (2026-08-05): confirmado que `InitialDataProvider` no memoiza nada internamente
  (pasa `value` directo al Context.Provider) — el fix tenía que ser en el call site, como
  ya se hizo en P0.1/P0.2. Ambos envueltos en `useMemo` con deps sobre los campos fuente
  (`initialData` completo en Home; los 3 campos de canjes específicos en
  `CanjesPageClient.tsx`, ya que ahí `initialData` trae más campos de los que este Provider
  necesita). Lint/typecheck limpios.

### [x] P3.9 — Suscripciones a store completo de Zustand (excepción a la norma del resto de la app)

- **Dimensión**: Performance (bajo impacto)
- **Archivos**: `src/context/SideBarContext.tsx:18` (`useSucEncargadoStore()`),
  `src/components/modals/VentaFormModal.tsx:73` (`useSucEncargadoStore()`)
- **Plan concreto**: cambiar a selectores del campo específico que cada uno usa, igual que el
  resto de la app (`useModalStore((s) => s.modalType)` como referencia de patrón).
- **Progreso** (2026-08-05): ambos a selector (`(s) => s.setSucEncargado` /
  `(s) => s.suc`). Lint/typecheck limpios. No se tocó el resto de `VentaFormModal.tsx` (sigue
  siendo el modal manual sin migrar a `ModalShell` de P3.12, fuera de alcance de este ítem
  puntual).

### [x] P3.10 — `next/image` sin `sizes` en avatares/logo del sidebar

- **Dimensión**: Performance (muy bajo impacto — imágenes chicas con width/height fijos)
- **Archivos**: `src/components/SideBarFooter.tsx:9-13`,
  `src/components/SideBarProfileSection.tsx:41-45,71-75`
- **Plan concreto**: agregar `sizes` acorde al tamaño real renderizado (ver
  `IMAGE_SIZES.sidebarAvatar` ya definido en `src/lib/next-image/imageSizes.ts` — usarlo).
- **Progreso** (2026-08-05): `SideBarProfileSection.tsx` ya no es el mismo archivo que vio el
  audit original (reescrito en paralelo por el usuario — ahora usa `useAvatarPreference` +
  `panelGlassBtnClass`, sigue teniendo los mismos 2 `<Image>` sin `sizes`). Se agregó
  `sizes="36px"` y `sizes="56px"` (el tamaño real de cada instancia — no coinciden exactamente
  con el `IMAGE_SIZES.sidebarAvatar` de 48px genérico, así que se usó el valor literal en vez
  de forzar la constante). `SideBarFooter.tsx` → `sizes="80px"`. Lint/typecheck limpios.

### [x] P3.11 — `useCuponTableFlow.ts` (391L) — extracción menor

- **Dimensión**: Componente largo (justificado en general, mejora menor posible)
- **Archivo**: `src/components/features/coupons/useCuponTableFlow.ts`
- **Plan concreto**: extraer el boilerplate repetido de resolución de error de límite de plan
  (presente en `handleSubmitPromocion`/`handleSubmitPuntos`/`handleConfirmUpdateEstado`) a un
  helper `resolveAndToastCuponError`.
- **Progreso** (2026-08-05): extraído. De paso noté que en los 3 call sites, el bloque
  `if (openPlanUpgradeIfNeeded...) return/throw` seguido de toast+`return/throw` en realidad
  hacía lo mismo al final (las 2 ramas siempre terminaban igual) — el helper ahora solo decide
  QUÉ mostrar (diálogo de upgrade o toast), y el `throw`/fin de función queda una sola vez en
  el caller, no duplicado en cada rama. Lint/typecheck limpios.

### [x] P3.12 — `VentaFormModal.tsx` (335L) — extracción menor

- **Dimensión**: Componente largo (borderline, mejora menor posible)
- **Archivo**: `src/components/modals/VentaFormModal.tsx`
- **Plan concreto**: extraer el mapeo de código de error de dominio → mensaje
  (`CARD_INACTIVE`/`USER_INACTIVE` en `handleConfirmarVenta`) a un `resolveVentaErrorMessage`
  reutilizable/testeable por separado.
- **Progreso** (2026-08-05): extraído como función pura a nivel de módulo (arriba del
  componente), toma `error: unknown` y devuelve el string final. Lint/typecheck limpios.
- **Progreso**: —

### [x] P3.13 — Confirmar limpieza de `localStorage` en `useComercioEncargado` en todo path de logout

- **Dimensión**: Seguridad (hallazgo marcado "necesita confirmación" por el audit, no
  aseverado como vulnerabilidad)
- **Archivo**: `src/hooks/useComercioEncargado.ts` (cachea en `localStorage` bajo
  `comercio_encargado_data`; `removeItem` en líneas 44, 156, 180)
- **Plan concreto**: si se resuelve P0.2 (migrar este hook a React Query), este ítem
  probablemente se resuelve solo al eliminar el `localStorage` cache por completo. Si P0.2 no se
  ataca en este pase, entonces sí: trazar manualmente cada camino de logout de la app
  (`useAuthLogout`, cierre de sesión de encargado, expiración de token) y confirmar que los 3
  `removeItem` cubren todos.
- **Progreso** (2026-08-05): resuelto como efecto colateral de P0.2 — al migrar el hook a React
  Query se eliminó el `localStorage` cache por completo, así que ya no hay nada que limpiar en
  ningún path de logout (nunca se vuelve a escribir ahí). De paso se confirmó que ningún flujo
  de logout llamaba a `clearComercioData()` (grep sin resultados fuera del propio hook) — en la
  versión vieja el dato SÍ podía quedar huérfano en `localStorage` tras logout. El hallazgo
  "necesita confirmación" del audit de seguridad era real, y quedó resuelto de raíz.

---

## Notas para continuar en otra sesión

- Este archivo **es** el estado — no hace falta releer los 5 reportes de auditoría originales,
  todo lo accionable está resumido acá con archivo:línea.
- Antes de arrancar cualquier ítem nuevo: correr `git status --short` para ver qué archivos
  tienen cambios sin commitear que no son de este plan (no tocarlos, no asumir que están libres).
- Los ítems P0/P1 tocan sistemas centrales (auth, hooks de datos grandes) — más riesgo, más
  tiempo de verificación. Los P2/P3 son mayormente cambios acotados a 1-2 archivos.
- Si un ítem revela que el problema es más grande de lo que este plan asumió (p. ej. P0.1 al
  leer los 6 hooks de auth resulta que SÍ necesitan reactividad completa), documentarlo en la
  sección "Progreso" de ese ítem y ajustar el plan ahí mismo — no silenciosamente abandonarlo.

### Estado final (2026-08-05): audit cerrado — 1 pendiente de follow-up

**Cerrado para merge a `test`.** 26 `[x]` + 2 `[~]` diferidos (P3.4, P3.5) + **1 `[ ]`
pendiente (P1.2)**.

| Ítem | Estado | Nota |
|------|--------|------|
| **P1.2** z-index | **PENDIENTE** (post-merge) | Parte modal hecha en P1.1. Remanente: escala **local** en este repo (~9900 / ~10000 / ~100000), migrar archivos listados en P1.2. **No** adoptar `--lp-z-*` actuales (`0…80`). |
| P3.4 naming | Cerrado — diferido | Rama dedicada si alguna vez se encara; no blocker. |
| P3.5 CuponTableModals props | Cerrado — diferido | No es prop-drilling real; no blocker. |
| Baseline `generateUsername.test.ts` | Corregido | Ver P0.1. Baseline tests: **65 suites / 62 passed, 283 / 282**. Quedan solo 3 fallas e2e-en-jest preexistentes. |

**Único follow-up de este plan:** retomar P1.2 con la decisión (b) ya tomada — escala local,
sin tocar `loopin-design-system` en ese pase.

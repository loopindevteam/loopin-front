# Plan de paridad web ↔ mobile (cliente)

Objetivo: que la experiencia cliente de `loopin-web-test` (web, rutas `src/app/(user)/`) y `loopin-front/mobile` (app real, rama `design-system-migration-mobile`) sean idénticas en color, componentes y páginas, centralizado en `loopin-design-system`. Ambos repos son worktrees del mismo git (`loopin-front` = rama `design-system-migration-mobile`, `loopin-web-test` = rama `test`), confirmado por `git worktree list`.

## ⚠️ Cupones — dirección de herencia (NO negociable)

**Fuente de verdad visual:** `src/components/ui/FlipCouponTicket.tsx` (web).

- Gradientes, flip a cara **DETALLE**, muescas por CSS mask, badges `OFERTA` / `CUMPLEAÑOS` / `CUPÓN`, código enmascarado + ojo.
- Wrappers web: `CuponCard`, `PromoCuponCard`, `BirthdayCuponCard` (+ historial reusando gradiente/mask).
- `@joapozzo/ui-client` `CouponTicketCard` es **interim solo para mobile**. Paridad = portar Flip → mobile, **nunca** reemplazar Flip por el ticket flat de mobile (error ya cometido en `b1b1579`; revertido).
- Regla Cursor: `.cursor/rules/coupon-ticket-source-of-truth.mdc`.

## Estado actual (verificado antes de escribir este plan, no asumido)

- **`@joapozzo/ui-client`** ya existe en `loopin-web-test/packages/ui-client` — 6 componentes portados (`Button`, `Card`, `ClienteHeroHeader`, `Divider`, `Inline`, `Stack`), escritos sobre primitivas RN.
- El spike de Turbopack + `react-native-web` (el gate de riesgo más grande del plan original) **ya está resuelto**: `next.config.ts` tiene `turbopack.resolveAlias` (`react-native` → `react-native-web`) y `resolveExtensions` con prioridad `.web.tsx`, y `react-native-web@0.21.2` está instalado en la web.
- **Consumo real**: web ya importa `Button` de `ui-client` en `src/components/ui/buttons/Button.tsx` y `OpenInBrowserPageClient.tsx`. Mobile (`loopin-front/mobile`) lo consume vía `file:../../loopin-web-test/packages/ui-client/joapozzo-ui-client-0.0.0.tgz` en 3 archivos (`ResultModal.tsx`, `NetworkNotice.tsx`, `ActivityStatsCard.tsx`).
- **Lo que NO está resuelto todavía** (por eso este plan): el color real que se renderiza en la web sigue viniendo de una paleta legacy (`--violet`, `--gray-*`, etc. en `src/app/styles/tokens.generated.css`) que **no coincide** con los primitivos `--lp-*`/mobile — ej. `--violet: #7b61ff` vs. `brand.600 = #6847F1` que usa mobile como `actionPrimary`. El propio header de `tokens.generated.css` lo admite: "paleta real de producción, no primitives compartidos con mobile". Mientras esto no se resuelva, cualquier componente compartido que se porte va a verse con un morado ligeramente distinto en cada plataforma.
- El resto de componentes de mobile (~27 en `src/components/ui`, ~27 en `src/features/*`) todavía no están portados, y las páginas no se compararon contenido-a-contenido más que en el análisis previo (Home, Explorar/Comercio, Cupones/Canjear, Credenciales/Historial, Perfil, Promociones).

## Fase A — Colores: una sola fuente de verdad (bloqueante, hacer primero) ✅ HECHO

Ejecutado: `WEB_PALETTE` en `build-web-css.mjs` ahora apunta a `foundations/tokens.json` donde había equivalente exacto (violeta completo → escala `brand`, success/error/warning/info -50/-100 → `green`/`red`/`amber`/`blue`). El cambio más relevante: `--violet` pasó de `#7b61ff` (brand.500) a `#6847f1` (brand.600), igualando el `actionPrimary` que ya usa mobile — es el color que usa `Button.tsx` en variantes primary/outline/link. `tokens.generated.css` regenerado. Falta verificación visual humana (correr `pnpm dev` y mirar Home/Botones/AuthActionShell) antes de dar la fase por 100% cerrada.


Todo lo demás hereda de esto: portar un componente antes de arreglar los colores solo produce el mismo componente con dos paletas distintas.

- **A.1** — En `loopin-design-system/scripts/build-web-css.mjs`, reemplazar los valores hardcodeados de `WEB_PALETTE` que tienen equivalente en `foundations/tokens.json` (`violet`→`brand.600 #6847F1`, `violet-0/50/100/200`→pasos de `brand`, `success/error/warning/info`→sus escalas en `primitive.color`) por esos mismos valores, en vez de números de producción independientes. Los que no tengan equivalente claro en tokens.json (ej. `rose`, `skyblue`, algunos grises intermedios) se dejan como están — no inventar mapeos forzados.
- **A.2** — Regenerar `tokens.generated.css`: `node scripts/build-web-css.mjs > ../loopin-web-test/src/app/styles/tokens.generated.css`.
- **A.3** — Verificación visual antes de dar por cerrada la fase: correr la web local, revisar las pantallas con más superficie violeta (Home, botones primarios, AuthActionShell) contra un screenshot previo al cambio. El shift esperado es sutil (#7b61ff → #6847f1) pero es exactamente el punto — que deje de ser "parecido" y pase a ser el mismo valor que mobile.
- **A.4** (no bloqueante, se hace en paralelo con Fase B/C a medida que se toca cada archivo) — reemplazar progresivamente los usos directos de `var(--violet)`, `var(--gray-*)`, etc. por `var(--lp-color-*)` en el código que se va tocando de todas formas al portar componentes/páginas, para poder eventualmente borrar la capa de alias. No se hace como barrida completa aparte — sería tocar decenas de archivos sin necesidad inmediata.

**Verificación de la fase**: `grep` de los valores hex de `foundations/tokens.json` (brand.600, etc.) aparece igual en `tokens.generated.css` y en el `colors.ts` que consume mobile.

## Fase B — Componentes: continuar `@joapozzo/ui-client` (lote 1 en curso)

**Lote 1 hecho** (`Badge`, `EmptyState`, `ErrorState`, `TextField`, puerto 1:1 de mobile): publicados en el paquete, barrel de `loopin-front/mobile/src/components/ui/index.ts` (y los 3 call-sites que importaban directo: `AsyncSection`, `NetworkNotice`, `SearchableSelect`) apuntando a `@joapozzo/ui-client`, locales borrados. Typecheck de mobile 0 errores nuevos (de paso se corrigió el mismo problema de `jsx: react-native` que ya se había arreglado en `loopin-web-test/mobile`, bajó de 208 a 3 errores preexistentes sin relación — dedup de `@types/react` en `react-native-svg`). 117 tests existentes pasan. Verificado visualmente en el simulador: el `Badge` ("Activo" en las tarjetas de cupón) renderiza igual con el bundle nuevo.

Pendiente del lote 1: swap del lado web (no había call-sites de estos 4 en `src/app/(user)/` todavía — se resuelve al cerrar las brechas de contenido de Fase C, wireando estos componentes en las páginas que hoy no tienen empty/error state).

**Lote 2 hecho**: `ModalShell` (+ `useAnimatedOverlay`), `ToastHost`, y los primitivos genéricos de `Skeleton` (`SkeletonBox`, `SkeletonLine`, `HorizontalSkeletonTrack`, `ListRowSkeleton`, `ProfileHeaderSkeleton`, `RepeatSkeleton`) portados a `ui-client` y conectados en `loopin-front/mobile` (barrel de `ui/` y `modals/`, más call-sites directos: `ConfirmModal`, `ResultModal`, `InfoSheet`, `SearchableSelect`, `OverlayContext`). Las variantes de Skeleton con forma específica a una card (`VisualCardSkeleton`, `CouponTicketSkeleton`, `CredentialCardSkeleton`, `CommerceCardSkeleton`) quedaron locales a propósito — dependen de cards que todavía no están portadas, se resuelven en el próximo lote de componentes junto con esas cards. Typecheck (0 errores nuevos) y 117 tests OK. Verificado que el bundle nuevo carga sin crash en el simulador (`ToastHost` se monta en la raíz vía `OverlayContext` — si el import estuviera roto la app no arrancaría).

**Lote 3 (próximo, no empezado)**: consolidar Input (mobile sin variantes, web con 8 — la mayoría fuera de `(user)/`, ver nota de scope abajo) y StatusBadge (mobile 5 tonos, web 11); después portar el resto de `mobile/src/components/ui` (~24 archivos) y `mobile/src/features/*` (~27 archivos) por lotes de uso real, empezando por los que las páginas de Fase C vayan necesitando (no alfabético). Ojo con `Input`: `src/components/ui/inputs/Input.tsx` de web se usa 26 veces en toda la app pero solo 2 dentro de `(user)/` — no consolidar de golpe, es un componente compartido con admin/comercio fuera de este alcance.

Por cada componente: diferenciar props/variantes actuales de cada lado → portar la versión RN de mobile como base → revestir con los tokens ya corregidos en Fase A → bump de versión del tarball/paquete → reemplazar call-sites en ambos repos → borrar el componente Tailwind/RN local una vez sin call-sites.

**Verificación por lote**: `tsc --noEmit` + tests en ambos repos, y una pasada visual (simulador + navegador) antes de cerrar el lote — no alcanza con que compile, hay que verlo.

**Lección del lote 2**: `tsc --noEmit` no alcanza como verificación del lado web — pasó limpio pero `next build` se rompió (Turbopack no puede parsear la sintaxis Flow de `react-native-safe-area-context`, dependencia nueva por `ModalShell`/`ToastHost`). Se arregló agregando `transpilePackages: ['react-native', 'react-native-web', 'react-native-safe-area-context']` en `next.config.ts` (fuerza a que pase por SWC en vez de quedar crudo). **De acá en adelante, correr `next build` — no solo `tsc`/tests — antes de dar cualquier lote de `ui-client` por cerrado del lado web**, sobre todo si el componente portado trae una dependencia nueva (peer o no).

## Fase C — Páginas: cerrar brechas de contenido y flujo

Requiere, además del trabajo técnico, decisiones de qué versión de cada pantalla es la de referencia. Se van a tomar por defecto las decisiones marcadas abajo (recomendación) y ejecutar salvo corrección:

- **C.1 Home** — nivelar secciones faltantes entre versiones.
- **C.2 Explorar/Comercio** — mismo trabajo.
- **C.3 Cupones/Canjear** — ✅ HECHO. Investigación más profunda reveló que "3 pasos vs 1 paso" no era el mismo flujo con distinto largo, sino dos features distintas: (a) *sumar puntos vía código* (web `CuponPuntosModal` / mobile `PointsCodeRedemptionCard`), ya alineadas en pasos de por sí; (b) *canjear un producto por puntos* (web `ProductCanje`→`ConfirmacionCuponModal`→`CuponModal`, 2 modales encadenados / mobile `ProductCouponGenerationCard`, ya en 1 paso — confirm inline + overlay de resultado en la misma card). Se fusionaron `ConfirmacionCuponModal`+`CuponModal` de web en un solo componente con estados internos (`confirm`→`result`), eliminando el segundo modal. Mobile no necesitó cambios — ya tenía el patrón correcto.
- **C.4 Credenciales/Historial** — nivelar contenido.
- **C.5 Perfil** — 🟡 EN CURSO. `ProfileCompletionCard` y `LegalSupportCard` portados a `src/app/(user)/perfil/` (nuevos, usan `Card`/`Stack`/`Inline`/`Badge` de `ui-client` directamente). `ProfileCompletionCard` insertado en `PerfilPageClient.tsx` (desktop y mobile). `LegalSupportCard` quedó con su import y sus dos call-sites comentados en `PerfilPageClient.tsx` — el archivo del componente existe y compila, pero no está wireado a la página todavía (no tiene las URLs reales configuradas, ver nota abajo). **Pendiente**: `ActivityStatsCard` (resumen de puntos totales + top 3 credenciales + tendencia vs. snapshot anterior) — es un gap real, el Perfil de web hoy no muestra puntos ni credenciales en ningún lado. Puerto más grande que los anteriores: necesita un contador animado (mobile usa `AnimatedCountText`) y persistencia del snapshot anterior (mobile usa `AsyncStorage`, web usaría `localStorage`) — evaluar si vale la pena portar la animación/tendencia o alcanza con el número + lista de credenciales. El countdown de cumpleaños NO es un gap real como se pensó originalmente — web ya tiene infraestructura de regalos de cumpleaños propia (`BirthdayGiftModal`, `BirthdayCuponCard`, `CumpleanosConfigPanel`), solo organizada distinto a mobile (mobile lo muestra inline en Perfil, web en otro lado) — antes de portar algo acá hay que comparar los dos flujos reales, no asumir que falta.
- **C.6 Promociones** — existe solo en web (`/promociones`), no tiene equivalente en mobile — **sin verificar todavía con la misma profundidad que C.3/C.5** (dado el error encontrado en C.3, no dar esto por sentado sin re-chequear primero si mobile ya cubre esto de otra forma, ej. dentro de Explorar/Comercio). Si se confirma el gap: construir la pantalla en mobile usando los componentes ya centralizados en `ui-client`.

**Verificación por página**: comparación visual completa (todas las secciones/estados: vacío, error, loading) en ambas plataformas.

**Bug encontrado y corregido (no relacionado a la migración, pero surgió durante la verificación visual)**: `mobile/src/features/coupons/birthdayCouponMapper.ts` usa `cod_prom_publico` (código de campaña, compartido entre sucursales) como `id`/React key de los regalos de cumpleaños — dos comercios distintos con el mismo código de campaña producían un "Encountered two children with the same key" en Home y Cupones. Se corrigió componiendo la key con comercio + índice en los dos `.map()` afectados (`app/(cliente)/(tabs)/home.tsx`, `app/(cliente)/(tabs)/cupones.tsx`). El campo `id`/`code` del mapper no se tocó (se sigue usando como valor real en otros lados) — el fix es solo en el `key` de React.

## Orden de ejecución

Fase A (colores) → Fase B lote 1-2 en paralelo con Fase A.4 → Fase C en el orden C.3, C.5, C.6 primero (las de brecha más visible/mayor decisión de producto), después C.1/C.2/C.4 → resto de Fase B por lotes, solapado con lo que cada página de Fase C necesite.

## Fuera de alcance

`@joapozzo/api-client`, `api-contracts`, `auth-core`, `query-core` — capa de datos/auth, sin relación con esta paridad visual, confirmado sin uso real relevante a este trabajo.

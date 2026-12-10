# Reglas para agentes en Loopin client

## Co-review

Para analizar observaciones de un co-review externo, seguir `co-review.md`.
Para el flujo de review con un subagente reviewer, seguir `REVIEW.md` (`/flujo-review`).

## Design system

Antes de tocar cualquier UI (componente, página, estilo), leer
`design-system/README.md` (reglas de contenido, color, tipografía,
espaciado, radios, elevación, movimiento e íconos, y qué CSS usa la app) y,
para componentes `lp-*`, `design-system/components.md`. Esa carpeta es una
referencia: no se importa desde la app.

La spec completa vive en el repositorio hermano `loopin-design-system`
(no está dentro de este checkout; con los repos clonados uno al lado del
otro, la ruta es `../loopin-design-system`). Si está clonado, leer también
`../loopin-design-system/DESIGN.md` y la entrada de
`../loopin-design-system/patterns/PAGE_SPECS.md` si la página ya está
relevada ahí; ante una diferencia con `design-system/`, manda ese repo.

No elegir un hex, sombra, radio o componente ad-hoc si ya existe un token o
contrato documentado — agregarlo al design system primero
(`DESIGN.md §20.3`), no resolverlo local.

## Errores

El back responde todo error como Problem Details (RFC 9457): `code` estable,
`detail` con el mensaje para el usuario y, si aplica, `errors` por campo,
`params` y `request_id`. Los códigos se exportan desde el back a
`src/types/api/error-codes.generated.ts` y
`packages/api-contracts/src/error-codes.generated.ts`
(`scripts/export_error_codes.py` del back); no se editan a mano.

- **Decidir por código, nunca por texto.** Usar `error.apiCode` de
  `ApiDomainError` / `ApiHttpError`, o `getApiErrorCode(error)`. No comparar
  ni buscar palabras en el mensaje: el texto cambia sin aviso. `error.code` es
  la categoría para la UI (`PLAN_LIMIT_REACHED`, `CONFLICT`...), no el código
  del back.
- **El mensaje ya es para el usuario.** `error.message` es el `detail` del back
  (con el código para soporte en un error interno). No armar otro texto encima
  salvo que la pantalla necesite uno propio para un código puntual.
- **Dónde mostrarlo:**
  - Campo del formulario: `applyServerErrors` (`src/lib/forms/applyServerErrors.ts`)
    con el mapa de campo del back a campo del form. Si marcó todo, sin toast largo.
  - Toast de una acción: `notifyError(error, fallback)` (`src/lib/ui/notifyError.ts`).
  - Lista o pantalla que no cargó: `QueryErrorState` (`src/components/ui/QueryErrorState.tsx`)
    con título, el error y `onRetry`. Para avisos fijos, `Alert`.
- **Firebase Auth:** `authErrorMessage(error, flow)` (`src/lib/auth/authErrorMessage.ts`),
  que usa el catálogo por `error.code` de `packages/auth-core/src/firebaseErrors.ts`
  (compartido con mobile). La blocking function es la única excepción que se
  reconoce por texto, y vive aislada ahí.
- **Mobile:** `apiErrorMessage(error, fallback)` de `packages/api-client`.
- **Tests:** armar los errores del back con `apiProblem` / `apiProblemError`
  (`src/test-utils/apiProblem.ts`).

## Modales de paneles encargado / admin

Fuente de verdad: `ConfirmDialog` y `ProductoFormModal` (como en `ProductoTable`).

- Confirmaciones → `ConfirmDialog`
- Detalle / rechazo con form corto → mismo shell blanco `rounded-2xl` que `ConfirmDialog`
- No usar `Modal.tsx` de otro repo ni mutar `ModalShell` global por un caso puntual
- Overlay: una sola capa `bg-black/40`, sin color ni blur duplicado en el contenedor
- Ver `.cursor/rules/panel-modals.mdc`

## Mobile cliente-only

> **Reconciliación pendiente.** La app mobile que entró a `test` en `0275799` no compila
> y sigue el contrato de errores viejo. Antes de tocar `mobile/` o `packages/`, leer
> `docs/MOBILE_RECONCILIACION.md`: lista cada pendiente con su ID, y los archivos
> afectados lo nombran en su primera línea. El alcance de esta sección (solo cliente o
> también encargado) está en revisión (E-01). `docs/MOBILE_CLIENT_APP_PLAN.md` y
> `docs/MOBILE_LOCAL_SMOKE_GUIDE.md` no están en `test`: están en
> `origin/feature/mobile-client-foundation`.

Antes de planificar o implementar cualquier trabajo de app mobile, leer:

- `docs/MOBILE_CLIENT_APP_PLAN.md`

Ese documento define el marco obligatorio para:

- alcance inicial solo rol `cliente`;
- reutilización entre web y app;
- segmentación por paquetes/features;
- cache/offline/performance;
- auth mobile;
- componentización;
- testing mínimo;
- límites de seguridad.

Regla corta:

```text
No duplicar lógica si puede vivir en packages.
No acoplar mobile a Next.
No implementar encargado/operativo/admin en la app inicial.
No permitir canjes/redenciones offline.
Cache agresivo para lectura; conexión obligatoria para escrituras sensibles.
```

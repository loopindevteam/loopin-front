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

## Modales de paneles encargado / admin

Fuente de verdad: `ConfirmDialog` y `ProductoFormModal` (como en `ProductoTable`).

- Confirmaciones → `ConfirmDialog`
- Detalle / rechazo con form corto → mismo shell blanco `rounded-2xl` que `ConfirmDialog`
- No usar `Modal.tsx` de otro repo ni mutar `ModalShell` global por un caso puntual
- Overlay: una sola capa `bg-black/40`, sin color ni blur duplicado en el contenedor
- Ver `.cursor/rules/panel-modals.mdc`

## Mobile cliente-only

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

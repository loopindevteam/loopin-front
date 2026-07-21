# Reglas para agentes en Loopin client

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

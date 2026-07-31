# Reglas para agentes en Loopin client

## Design system

`loopin-design-system` es un repositorio hermano (no vive dentro de este
checkout): en una máquina con los repos de Loopin clonados uno al lado del
otro, la ruta es `../loopin-design-system`. Antes de tocar cualquier UI de
la app mobile, leer `../loopin-design-system/DESIGN.md`,
`../loopin-design-system/platforms/MOBILE.md` y la entrada correspondiente
en `../loopin-design-system/patterns/PAGE_SPECS.md` (sección "Mobile
cliente") si la pantalla ya está relevada ahí. No elegir un color, tamaño,
sombra o componente ad-hoc si ya existe un token o contrato documentado —
agregarlo al design system primero (`DESIGN.md §20.3`), no resolverlo
local. `packages/design-tokens` es la proyección consumible de esos
tokens: si un valor no está ahí, no se inventa un hex/rem suelto en el
componente, se agrega el token primero.

## Mobile cliente-only

Antes de planificar o implementar cualquier trabajo de app mobile, leer:

- `docs/MOBILE_CLIENT_APP_PLAN.md`
- `docs/MOBILE_FEATURE_THREAD.md`
- `docs/MOBILE_LOCAL_SMOKE_GUIDE.md`
- `docs/MOBILE_ROAD_TO_PUBLISH.md` para configuración nativa, QA de release o publicación;
- `docs/LOOPIN_INTELLIGENT_FEATURES_BACKLOG.md`
- `docs/MOBILE_SPECIALIZED_AGENTS.md`

Estos documentos definen el marco obligatorio para:

- alcance inicial sólo rol `cliente`;
- reutilización entre web y app;
- segmentación por paquetes/features;
- cache/offline/performance;
- auth mobile;
- componentización;
- testing mínimo;
- límites de seguridad;
- orden vivo de features mobile;
- revisión por agentes especializados.

## Whitelist de roles (front)

Fuente de verdad: `@loopin/auth-core` → `APP_ROLE_WHITELIST`.

```text
mobile → solo cliente
web    → cliente + encargado
admin / operativo → no habilitados en estas superficies (por ahora)
```

Barrera actual en front (`validateClienteSession` / `AuthContext.validateUserRole`). No abrir encargado en mobile sin cambiar la whitelist.

## Regla corta

```text
No duplicar lógica si puede vivir en packages.
No acoplar mobile a Next.
No implementar encargado/operativo/admin en la app inicial.
No permitir canjes/redenciones offline.
Cache agresivo para lectura; conexión obligatoria para escrituras sensibles.
Cada feature debe pasar por contrato -> mapper -> query/hook -> estados mobile -> tests.
```

## UI mobile — ayuda contextual

```text
Copy de ayuda o explicación secundaria → InfoSheet (`@/components/ui/InfoSheet`), no párrafos densos en cards.
Preferir acciones densas (título + input + CTA) + info on-demand.
Reutilizar InfoSheet antes de inventar otro modal/sheet de ayuda.
```

## UI mobile — skins de oferta / ticket

```text
Producto pre-cupón / listados → ProductOfferCard (foto + nombre + pts + CTA opcional).
Cupón activo / canjeado / historial de canjes → CouponTicketCard (ticket violeta + copy icon).
No reinventar cards de producto/cupón por pantalla.
```

## Constantes compartidas (WhatsApp)

```text
Soporte WhatsApp vive en `@loopin/app-constants` (`LOOPIN_SUPPORT_WHATSAPP_*`, `buildWhatsAppUrl`).
Web (useWhp) y mobile (perfil) deben importar de ahí; no hardcodear el número.
```

## Gates obligatorios para mobile

Cada feature mobile debe pasar por estos lentes, aunque lo implemente una sola persona/agente:

1. Product mobile.
2. API/contracts.
3. Cache/offline.
4. UX nativa.
5. Performance.
6. Accessibility.
7. QA.

Si alguno queda indefinido, la feature no está lista.

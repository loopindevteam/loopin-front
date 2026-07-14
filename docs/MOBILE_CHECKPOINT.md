# Mobile checkpoint — cliente foundation

Fecha: 2026-07-13  
Rama: `feature/mobile-client-foundation`  
Worktree: `client-mobile-worktree`

## Estado

La app mobile cliente-only ya superó la etapa scaffold. Hay base funcional con datos reales, cache persistente, navegación y pruebas.

Implementado:

- Expo + Expo Router.
- Firebase Auth mobile.
- Guard cliente con `GET /usuarios/validate_cliente`.
- React Query + persistencia SQLite.
- NetInfo + online manager.
- UI primitives mobile.
- Agentes especializados mobile.
- Perfil cliente real.
- Cupones cumpleaños reales.
- Explorar comercios real.
- Detalle comercio real.
- Productos y promociones por comercio.

## Features actuales

### Perfil

- Endpoint: `GET /usuarios/ver_perfil`.
- Mapper mobile.
- Pull-to-refresh.
- Offline con cache.
- Tests de contrato/mapper.

### Cupones cumpleaños

- Endpoint: `GET /codigos_promocion/cumple`.
- Normaliza `cupones_cumpleanos: {}` a `[]`.
- Card con `expo-image`.
- Pull-to-refresh.
- Empty/error/offline states.

### Explorar comercios

- Endpoint: `GET /sucursales`.
- Endpoint: `GET /rubros`.
- `FlatList`.
- Búsqueda con debounce.
- Filtro por rubro.
- Prefetch hacia detalle.

### Detalle comercio

- Ruta: `/(cliente)/comercios/[commerceId]`.
- ID estable: `neg_id-suc_id`.
- Endpoint productos: `GET /productos/negocio_sucursal/{neg_id}/{suc_id}`.
- Endpoint promociones: `GET /codigos_promocion/{neg_id}/{suc_id}`.
- Secciones independientes.
- Pull-to-refresh.

## Validaciones actuales

Comandos usados:

```bash
pnpm --ignore-workspace --dir mobile run typecheck
pnpm --ignore-workspace --dir mobile run test
pnpm --ignore-workspace --dir mobile exec expo install --check
```

Último resultado conocido:

- Typecheck: OK.
- Tests: OK.
- Expo dependency check: OK.

## Riesgos / decisiones pendientes

- Falta smoke real en emulador/dispositivo.
- Firebase Auth usa JS SDK; persistencia nativa fina de sesión queda pendiente.
- No hay UI visual final; hay foundation y pantallas funcionales.
- Canjes/redenciones siguen fuera de alcance y deben requerir conexión real.
- Si productos/promos crecen mucho, detalle debe migrar secciones a listas virtualizadas o tabs internas.
- Si una pantalla empieza a requerir 3+ roundtrips dependientes, evaluar BFF mobile.

## Próximo paso recomendado

`Feature 5K — Canjes/redenciones cliente`.

Objetivo:

- Revisar endpoints reales de canje cliente/promoción/puntos.
- Diseñar UX de confirmación reforzada.
- Bloquear totalmente offline.
- No usar mutation queue.
- Manejar rate limit, duplicados, saldo insuficiente y códigos inválidos.
- Invalidar credenciales, historial tarjeta, historial canjes, cupones/promociones.
- Evaluar si hace falta BFF o endpoint específico para evitar roundtrips sensibles.

## Reglas para continuar

- No tocar `main`.
- No tocar API salvo lectura.
- No agregar roles encargado/operativo/admin.
- No acoplar mobile a Next.
- Cada feature pasa por:
  - Product mobile;
  - API/contracts;
  - Cache/offline;
  - UX nativa;
  - Performance;
  - Accessibility;
  - QA.

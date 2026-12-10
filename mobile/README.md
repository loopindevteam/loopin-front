# Loopin mobile

> **Reconciliación pendiente.** Esta app no compila ni arranca todavía: le faltan
> paquetes compartidos y tiene que adaptarse al contrato de errores. Todo lo pendiente
> está en [`../docs/MOBILE_RECONCILIACION.md`](../docs/MOBILE_RECONCILIACION.md), y cada
> archivo afectado lo nombra en su primera línea. El alcance (solo cliente o también
> encargado) está en revisión (E-01). `MOBILE_CLIENT_APP_PLAN.md` y
> `MOBILE_LOCAL_SMOKE_GUIDE.md`, de la lista de abajo, no están en `test`: viven en
> `origin/feature/mobile-client-foundation`.

App mobile Expo para el alcance inicial cliente-only.

Antes de implementar, leer:

- `../docs/MOBILE_CLIENT_APP_PLAN.md`
- `../docs/MOBILE_LOCAL_SMOKE_GUIDE.md`
- `../AGENTS.md`

Reglas principales:

- La app inicial solo admite rol `cliente`.
- No acoplar mobile a Next.
- Compartir contratos, API client, auth core, query core y design tokens desde `packages`.
- Cache agresivo para lecturas.
- Conexión obligatoria para canjes, redenciones y acciones con valor.

## Primer hito

```text
Abrir app -> resolver sesión Firebase disponible -> validar cliente -> entrar a tabs vacías
```

## Variables

Copiar `.env.example` a `.env` y completar:

- `EXPO_PUBLIC_API_BASE_URL`
- `EXPO_PUBLIC_FIREBASE_API_KEY`
- `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `EXPO_PUBLIC_FIREBASE_PROJECT_ID`
- `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `EXPO_PUBLIC_FIREBASE_APP_ID`

## Estado actual

La app ya tiene:

- Firebase Auth por email/password.
- Validación `GET /usuarios/validate_cliente`.
- Guard cliente para tabs.
- Pantalla de acceso no permitido.
- Logout con limpieza de React Query.
- React Query persistente con `expo-sqlite`.
- Estado online/offline con NetInfo.
- Prefetch post-auth de perfil y cupones de cumpleaños.
- Helper para bloquear acciones sensibles sin conexión.
- Sesión Firebase persistida en dispositivo con `@react-native-async-storage/async-storage`.

## Validaciones

```bash
pnpm --ignore-workspace --dir mobile run typecheck
pnpm --ignore-workspace --dir mobile run test
pnpm --ignore-workspace --dir mobile exec expo install --check
```

La sesión de Firebase Auth se persiste en iOS/Android con AsyncStorage; al reabrir la app deberías entrar directo si el token sigue válido y el usuario es cliente.

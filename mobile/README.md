# Loopin mobile

App mobile Expo para el alcance inicial cliente-only.

Antes de implementar, leer:

- `../docs/MOBILE_CLIENT_APP_PLAN.md`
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

Nota: esta versión usa el Firebase JS SDK disponible en el proyecto. La persistencia nativa fina de sesión queda para una fase posterior si adoptamos un adapter compatible o React Native Firebase.

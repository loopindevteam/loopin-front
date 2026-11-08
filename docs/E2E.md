# E2E (Playwright)

Smoke de auth y URL sync contra un build de producción (`next start`) y una API
simulada. No toca el backend real ni Firebase.

## Cómo correrlos

```bash
pnpm build:e2e   # build apuntando a la API simulada (http://localhost:4010)
pnpm test:e2e    # levanta la API simulada y next start (:3001), corre los specs
```

En CI lo hace el job `e2e` de `.github/workflows/ci.yml` con los mismos dos pasos.

## Qué cubren

| Spec | Qué prueba |
| --- | --- |
| `e2e/auth.spec.ts` | Redirecciones del proxy (`src/proxy.ts`) por sesión y rol |
| `e2e/url-sync.spec.ts` | Que los filtros en la URL sobrevivan un reload (cliente y encargado) |

Los tests no hacen login: `setAuthCookies` (`e2e/helpers/auth.ts`) escribe las cookies
de sesión (`loopin_token`, `loopin_meta`) como las deja el login real, con un JWT
sintético que el proxy acepta porque solo mira `exp`. Cada `goto` y `reload` exige
status 200, para que una página que falla con la misma URL no pase en verde.

## Piezas

- **`e2e/mock-api.mjs`:** servidor Node sin dependencias. Responde con
  `e2e/mock-api-fixtures.json` (`"METHOD /path"` → body), al navegador y al servidor
  de Next. Lo levanta Playwright como primer `webServer`.
- **`e2e/build.mjs` (`pnpm build:e2e`):** `NEXT_PUBLIC_API_BASE_URL` queda fija en el
  build, así que hay que compilar apuntando al mock. También completa
  `NEXT_PUBLIC_FIREBASE_*` con placeholders y deja la marca `.next/e2e-api-url`.
- **`playwright.config.ts`:** pasa `API_BASE_URL` al servidor de Next (se lee en
  runtime) y aborta si `.next/e2e-api-url` falta o no coincide con la URL del mock.
- **`src/api/__tests__/e2e-mock-contracts.test.ts` (jest):** valida cada respuesta del
  mock contra el schema del código que la lee.

### Logout de Firebase

El navegador de test no tiene usuario de Firebase. Al hidratar, `useAuthSessionSync`
recibe `null` y llama a `POST /api/auth/logout`, que borraría las cookies unos cientos
de ms después de cargar. `setAuthCookies` intercepta ese request para que las cookies
sobrevivan. El cliente igual queda `UNAUTHENTICATED`, lo que no redirige. Los specs de
URL sync esperan la respuesta de ese logout antes de recargar, para probar siempre el
peor caso. Tiene que ser la respuesta y no el request: un reload que sale antes cancela
el fetch y la cookie nunca se borra, así que sacar el stub no se notaría.

## Agregar un endpoint al mock

1. Agregá la respuesta a `e2e/mock-api-fixtures.json` con la clave `"METHOD /path"`
   (sin query string).
2. Clasificala en `e2e-mock-contracts.test.ts`: en `SCHEMA_VALIDATORS` si el
   consumidor tiene schema zod, o en `READ_FIELDS` con el campo que lee. El test falla
   si una ruta del JSON no está en ninguno de los dos.
3. `pnpm test` y `pnpm test:e2e`.

## Troubleshooting

| Síntoma | Causa | Qué hacer |
| --- | --- | --- |
| `El build de .next no apunta a la API simulada` | El `.next` es de un `pnpm build` normal o de otro puerto | `pnpm build:e2e` |
| `[mock-api] sin mock: GET /...` en el log | Una pantalla llama a un endpoint que el mock no cubre | Agregalo (ver arriba). Las llamadas del navegador dependen del timing y pueden aparecer en una corrida y no en otra |
| `... is already used, make sure that nothing is running on the port/url`, `EADDRINUSE` o timeout del `webServer` | El puerto 4010 o el 3001 está ocupado | Liberalo, o usá `E2E_MOCK_API_PORT` (en el build y en el test) y `PLAYWRIGHT_PORT` |
| Un test de encargado termina en `/register/encargado/step2` o `/step3` | `getEncargadoSetupStatus` no dio `complete` (lo llama `requireEncargadoPanelReady`) | Revisá los fixtures de `GET /usuarios/validate_encargado` y `GET /encargado_sucursal/sucursal` |
| Después de correr los E2E, `pnpm start` en local llama a localhost:4010 | `.next` quedó compilado para E2E | `pnpm build` |

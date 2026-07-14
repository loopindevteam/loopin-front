# Guía para abrir y probar la app mobile cliente

Esta guía está pensada para alguien que viene de web y quiere probar la app Expo sin saber todavía el ecosistema mobile.

Objetivo:

`abrir app → login cliente → explorar → adherirse → generar cupón → ver cupón → sumar puntos`

## Qué leer antes

Lectura mínima, en este orden:

1. `docs/MOBILE_CLIENT_FLOW_QA.md` 
2. Este documento.
3. `docs/MOBILE_FEATURE_THREAD.md` sólo si vas a seguir desarrollando.

Referencias oficiales útiles:

- [Expo: set up your environment](https://docs.expo.dev/get-started/set-up-your-environment/)
- [Expo: Android Studio Emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [Expo CLI shortcuts](https://docs.expo.dev/more/expo-cli/)
- [Expo environment variables](https://docs.expo.dev/guides/environment-variables/)

## Estado actual de la app

La app ya tiene una base funcional cliente-only:

- Firebase Auth.
- Validación `GET /usuarios/validate_cliente`.
- Tabs cliente.
- Explorar comercios.
- Detalle comercio.
- Adhesión a comercio.
- Generación de cupón desde producto.
- Pantalla Cupones:
  - activos;
  - canjeados;
  - cumpleaños;
  - sumar puntos con código.
- Credenciales.
- Historiales.
- Cache offline con React Query + SQLite.
- Bloqueo online-only para acciones sensibles.

No tiene todavía UI visual final. Es una app funcional/base para probar comportamiento.

## Ruta de trabajo correcta

Trabajar siempre en:

```powershell
D:\Adobe\Hard Work\Proyectos\Loopin - Gentio\loopin\client-mobile-worktree
```

No trabajar sobre `main`.

Rama esperada:

```powershell
git branch --show-current
```

Debe devolver:

```text
feature/mobile-client-foundation
```

## Setup de variables

Entrar al worktree:

```powershell
cd "D:\Adobe\Hard Work\Proyectos\Loopin - Gentio\loopin\client-mobile-worktree"
```

Crear `.env` mobile si no existe:

```powershell
Copy-Item mobile\.env.example mobile\.env
```

Completar:

```env
EXPO_PUBLIC_API_BASE_URL=
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```

Importante:

- Las variables `EXPO_PUBLIC_*` quedan embebidas en el bundle mobile. No poner secretos privados.
- La config pública de Firebase está bien acá.
- No commitear `mobile/.env`.

### Qué URL usar para la API

Si usás API test remota:

```env
EXPO_PUBLIC_API_BASE_URL=https://tu-api-test...
```

Si usás FastAPI local desde Android emulator:

```env
EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:8000
```

No usar `http://localhost:8000` en Android emulator para llamar a la API de tu PC. Dentro del emulador, `localhost` es el propio emulador.

Si usás Expo Go en teléfono físico:

```env
EXPO_PUBLIC_API_BASE_URL=http://IP_DE_TU_PC:8000
```

Ejemplo:

```env
EXPO_PUBLIC_API_BASE_URL=http://192.168.0.25:8000
```

En ese caso, teléfono y PC tienen que estar en la misma red WiFi, y FastAPI debe escuchar en una interfaz accesible, no sólo `127.0.0.1`.

## Validar antes de abrir emulador

Desde el worktree:

```powershell
pnpm --ignore-workspace --dir mobile run typecheck
pnpm --ignore-workspace --dir mobile run test
pnpm --ignore-workspace --dir mobile exec expo install --check
```

Resultado esperado:

- Typecheck OK.
- Tests OK.
- Expo dependency check OK.

Si esto falla, no abras el emulador todavía. Primero arreglar la base.

## Opción recomendada en Windows: Android emulator

### 1. Instalar Android Studio

Instalar Android Studio y crear un emulador desde Device Manager.

Recomendación inicial:

- Pixel virtual device.
- Android reciente.
- Google APIs image.

La guía oficial está acá:

- [Expo Android Studio Emulator](https://docs.expo.dev/workflow/android-studio-emulator/)

### 2. Abrir el emulador

Desde Android Studio:

```text
Android Studio → Device Manager → Play
```

Esperar a que Android termine de iniciar.

### 3. Levantar Expo

Desde el worktree:

```powershell
pnpm --ignore-workspace --dir mobile exec expo start --clear
```

Cuando Expo abra el panel en terminal:

- presionar `a` para abrir en Android;
- o `Shift + A` para elegir dispositivo/emulador si hay más de uno.

Atajos útiles del CLI:

- `a`: abrir Android.
- `r`: recargar app.
- `m`: abrir menú dev.
- `j`: abrir debugger, si está disponible.

### 4. Si no abre

Probar:

```powershell
pnpm --ignore-workspace --dir mobile run android
```

Si sigue sin abrir:

- confirmar que el emulador está iniciado;
- confirmar que Android Studio instaló Android Emulator y SDK Platform Tools;
- cerrar Expo y relanzar con `--clear`;
- revisar que no haya otra instancia Metro vieja.

## Opción alternativa: teléfono físico con Expo Go

Sirve para una prueba rápida.

Pasos:

1. Instalar Expo Go en el teléfono.
2. PC y teléfono en la misma red.
3. En `.env`, usar `EXPO_PUBLIC_API_BASE_URL=http://IP_DE_TU_PC:8000` si la API es local.
4. Levantar:

```powershell
pnpm --ignore-workspace --dir mobile exec expo start --clear
```

1. Escanear QR con Expo Go.

Si no conecta:

- probar modo Tunnel desde Expo CLI;
- revisar firewall de Windows;
- revisar que el teléfono y PC estén en la misma red;
- si la API es local, asegurarse de que FastAPI escuche públicamente en la LAN.

## Datos mínimos para probar el flujo

Antes del smoke, necesitás estos datos en API test:

### Usuario cliente

- Email/password válidos en Firebase.
- Email verificado.
- Usuario creado en FastAPI como cliente.
- `GET /usuarios/validate_cliente` debe responder OK.

### Comercio

- Sucursal publicada/visible para cliente.
- Negocio/sucursal compliant si aplica.
- Debe aparecer en `GET /sucursales`.

### Producto canjeable

- Producto publicado/visible.
- `pro_cantidad_disp > 0`.
- `pro_puntos_canje` menor o igual a los puntos de la credencial del cliente.

### Credencial

Para probar generación de cupón:

- el cliente debe estar adherido al comercio;
- o tenés que probar primero el flujo “Sumarme a este comercio”.

### Código de puntos

Para probar sumar puntos:

- código público activo;
- no agotado;
- no usado previamente por ese cliente.

## Smoke test principal

### Paso 1 — Login

1. Abrir app.
2. Ingresar email/password cliente.
3. Confirmar que entra a tabs cliente.

Esperado:

- No queda en forbidden.
- No muestra error de email no verificado.
- No muestra error de Firebase config.

### Paso 2 — Explorar

1. Ir a tab `Explorar`.
2. Confirmar que aparecen comercios.
3. Buscar por nombre/rubro.
4. Entrar a un comercio.

Esperado:

- Lista carga.
- Filtros no rompen.
- Detalle abre.

### Paso 3 — Adherirse

1. En detalle comercio, buscar card “Sumarme a este comercio”.
2. Tocar CTA.
3. Cancelar una vez.
4. Repetir y confirmar.

Esperado:

- Se crea credencial.
- Aparece “Ya estás adherido”.
- Muestra puntos.
- Si está offline, bloquea.

### Paso 4 — Generar cupón

1. En la sección Productos, elegir producto con stock y puntos suficientes.
2. Tocar `Generar cupón`.
3. Cancelar una vez.
4. Repetir y confirmar.

Esperado:

- Muestra código generado.
- No dice que el producto fue entregado.
- Descuenta puntos al refrescar credencial.
- El producto puede actualizar stock al refrescar detalle.

### Paso 5 — Ver cupón

1. Ir a tab `Cupones`.
2. Revisar “Cupones activos”.

Esperado:

- El código generado aparece en activos.
- El texto indica que se muestra en el comercio.

### Paso 6 — Sumar puntos

1. En `Cupones`, usar “Sumar puntos con código”.
2. Ingresar código con minúsculas y espacios.
3. Tocar Continuar.
4. Confirmar.

Esperado:

- El código se normaliza.
- Se acreditan puntos.
- Muestra mensaje con puntos y sucursal.
- Credenciales quedan invalidadas/refrescables.
- Si el código es inválido/usado/agotado, muestra error de negocio.

## Prueba offline mínima

Con app ya usada una vez online:

1. Activar modo avión en emulador/teléfono.
2. Abrir `Explorar`.
3. Abrir `Cupones`.
4. Intentar:
  - adherirse;
  - generar cupón;
  - sumar puntos.

Esperado:

- Lecturas cacheadas pueden mostrarse con aviso offline.
- Mutaciones sensibles quedan bloqueadas.
- No se encolan mutaciones.

## Comandos útiles durante pruebas

Typecheck:

```powershell
pnpm --ignore-workspace --dir mobile run typecheck
```

Tests:

```powershell
pnpm --ignore-workspace --dir mobile run test
```

Expo clean start:

```powershell
pnpm --ignore-workspace --dir mobile exec expo start --clear
```

Android directo:

```powershell
pnpm --ignore-workspace --dir mobile run android
```

Expo dependency check:

```powershell
pnpm --ignore-workspace --dir mobile exec expo install --check
```

## Problemas frecuentes

### “Network request failed”

Revisar:

- `EXPO_PUBLIC_API_BASE_URL`.
- Si Android emulator usa API local, debe ser `http://10.0.2.2:8000`.
- Si teléfono físico usa API local, debe ser `http://IP_DE_TU_PC:8000`.
- FastAPI debe estar levantado.
- Firewall de Windows.
- CORS si aplica.

### “Firebase config incompleta”

Revisar `mobile/.env`.

Faltan una o más:

- `EXPO_PUBLIC_FIREBASE_API_KEY`
- `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `EXPO_PUBLIC_FIREBASE_PROJECT_ID`
- `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `EXPO_PUBLIC_FIREBASE_APP_ID`

Después de cambiar `.env`, reiniciar Expo con:

```powershell
pnpm --ignore-workspace --dir mobile exec expo start --clear
```

### Login OK pero forbidden

Posibles causas:

- email Firebase no verificado;
- usuario existe en Firebase pero no en FastAPI como cliente;
- `validate_cliente` responde `403`;
- token viejo.

Probar:

- cerrar sesión;
- reiniciar app;
- confirmar usuario backend.

### No aparece comercio

Posibles causas:

- sucursal no publicada;
- sucursal suspendida/no compliant;
- backend test sin datos;
- token no cliente.

Revisar `GET /sucursales` en API test.

### No puedo generar cupón

Posibles causas:

- no estás adherido;
- credencial inactiva;
- puntos insuficientes;
- producto sin stock;
- producto no activo/publicado;
- estás offline.

### Código de puntos falla

Posibles causas:

- código incorrecto;
- código agotado;
- ya usado por ese cliente;
- credencial inactiva;
- backend no pudo crear credencial automáticamente;
- estás offline.

## Cuándo considerarlo listo para seguir

No avanzar a otra feature grande hasta poder completar al menos una vez:

- Login cliente.
- Explorar comercios.
- Entrar a detalle.
- Adherirse.
- Generar cupón.
- Ver cupón activo.
- Sumar puntos con código.
- Probar offline bloqueando mutaciones.

Cuando eso pase, siguiente etapa razonable:

- pulir UX visual;
- agregar navegación de éxito;
- evaluar QR/scanner;
- mejorar testing UI.


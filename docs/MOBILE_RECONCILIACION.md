# Reconciliación pendiente de la app mobile

Qué falta para que la app mobile que entró a `test` en el commit `0275799` ("Bring the
current mobile app onto test") compile, arranque y siga las mismas reglas que la web y el
back. Relevado el 07/12/2026 sobre `test`. Las referencias a líneas son de esa fecha: si
no coinciden, buscá la función o el texto que se nombra.

## Estado

- **No compila.** `cd mobile && pnpm exec tsc --noEmit` da 835 errores:
  - unos 260 son símbolos que no existen en `packages/` (A-01, A-02);
  - 442 vienen de dos versiones de `@types/react` (A-04).
- **No arranca.** Metro no arma el bundle: `LoadingState.tsx` se borró y se sigue
  importando (A-03). Además, las clases de API que faltan (A-01) quedan `undefined` en
  tiempo de ejecución.
- **Usa el contrato de errores viejo.** El back y la web responden y leen Problem Details
  (RFC 9457) y deciden por el código del error, nunca por el texto. Las reglas están en
  la sección "Errores" de `AGENTS.md`. Mobile decide por texto y por status (sección C).
- **Algunas validaciones no coinciden con el back** y terminan en 422 en flujos reales
  (sección D).
- **El alcance no está decidido.** La app trae pantallas de encargado y lo documentado
  dice "solo cliente" (E-01).

## Cómo usar este documento

- **IDs:** cada pendiente tiene un ID (`A-01`, `C-03`...).
- **Punteros:** cada archivo afectado tiene en la primera línea un comentario así:

  ```ts
  // Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-01, D-05).
  ```

- **Listar todo:** `git grep -n "MOBILE_RECONCILIACION"` muestra los archivos con su
  puntero. La tabla "Archivos", al final, tiene la misma lista.
- **Cerrar un ítem:** al resolver un ID, sacalo del puntero de cada archivo y de este
  documento. Cuando un archivo no tiene IDs pendientes, se borra la línea.
- **Archivos sin puntero:** los JSON, los generados y los tests (salvo A-06 y A-07)
  aparecen solo acá.

## A. Compilar y arrancar (bloqueante)

**A-01. Paquetes del lado encargado que no existen en ninguna rama.** La app se escribió
contra un `packages/` local que no se subió. `git log --all -S` encuentra estos símbolos
solo como imports en `0275799`.

- **`@loopin/api-client`, 11 clases** (se importan en `mobile/src/api/client.ts`):

  | Clase | Métodos que usa mobile |
  | --- | --- |
  | `AuthApi` | `resolveRole`, `validateEncargado` |
  | `BusinessStatusApi` | `getSucursalEncargado`, `getCompliance`, `refreshCompliance`, `getPlanes`, `getCurrentSubscription`, `createSubscription`, `cancelSubscription`, `syncSubscription`, `getBusinessContext`, `updateSucursal`, `updateEncargadoProfile` |
  | `CanjeApi` | `canjearCodigoCliente`, `canjearCodigoPromocion`, `canjearCodigoPuntos`, `validarCodigoCliente`, `validarCodigoPromocion`, `getTodosLosCanjesEncargado` |
  | `CuponApi` | ~11 métodos de promocionales, puntos y cumpleaños |
  | `DashboardApi` | 7 métricas |
  | `EncargadoClienteApi` | `getClientes`, `getHistorialTarjetaEncargado`, `updateEstadoTarjeta` |
  | `EncargadoProductoApi` | `createProducto`, `updateProducto`, `updateProductoData`, `deleteProducto`, `getProductosNegocioSucursal` |
  | `EncargadoRegisterApi` | `generateBusiness`, `registerManager` |
  | `PublicationApi` | `requestBusinessPublication` |
  | `StaffApi` | `createUser`, `listStaff`, `updateStaffStatus` |
  | `VentaApi` | `createVenta`, `anularVenta`, `buscarClientes`, `fetchAllVentas` |

- **`@loopin/api-contracts`, unos 60 símbolos:**
  - **Plan y suscripción:** `PlanLimitCode`, `LimiteUsoItem`, `SubscriptionStatus`,
    `BillingPlan`, `FREE_PLAN_CODE`, `createSubscriptionFormSchema`,
    `CreateSubscriptionFormValues`, `CancelSubscriptionRequest`.
  - **Sucursal y perfil:** `sucursalUpdateFormSchema`, `SucursalUpdateFormValues`,
    `EncargadoProfileUpdateRequest`, `resolveCommercePublicationState`,
    `CommercePublicationState`.
  - **Cupones:** `CODIGO_ESTADO`, `CodigoPromocional`, `CreateCuponPromocionRequest`,
    `CreateCuponPuntosRequest`, `PatchCodigoPromocionRequest`, `RecargarCuponRequest`,
    `RenovarCumpleRequest`, `editCuponPromocionFormSchema`, `cuponPuntosFormSchema`,
    `cuponVigenciaFormSchema`.
  - **Beneficio de un cupón:** `initialBenefitFormState`, `benefitFormReducer`,
    `buildCodPromDescFromState`, `sanitizeNx1Digits`, `sanitizePercentDigits`,
    `BenefitFormState`, `BenefitKind`, `BundlePreset`, `PercentPreset`.
  - **Productos:** `EncargadoProducto`, `isProductoTipoCumpleanos`,
    `PRO_TIPO_PRODUCTO_REGALO`, `PRODUCTO_TIPO_FISICO`, `productoCreateFormSchema`,
    `ProductoFormData`.
  - **Ventas y canjes:** `COMPRA_ESTADO`, `ventaCreateFormSchema`, `CompraFormData`,
    `ClienteCompraSearchPayload`, `ClienteCompraSearchResult`, `canjeValidarFormSchema`,
    `CanjearCodigoClienteRequest`, `CanjearCodigoPromocionRequest`.
  - **Equipo:** `createBusinessUserRequestSchema`, `CreateBusinessUserRequest`,
    `UpdateStaffStatusRequest`, `generateStaffPassword`, `generateStaffUsername`.
  - **Otros:** `DashboardDateRange`, `businessGenerationRequestSchema`,
    `managerRegistrationRequestSchema` y sus tipos.
  - **Del lado cliente:** `HomeFeedResponse`, `HomeFeedSection`, `HomeFeedProductItem` y
    `HomeFeedPromotionItem`.
- **Otros paquetes:**
  - `@loopin/api-client`: `ClienteApi.getHomeFeed` (el back tiene `GET /cliente/home/feed`).
  - `@loopin/query-core`: el árbol `mobileQueryKeys.encargado` (`businessStatus`,
    `canjes`, `clientes`, `cupones`, `dashboard`, `equipo`, `productos`, `ventas`),
    `mobileStaleTime.homeFeed` y los `mobileStaleTime.encargado*`.
  - `@loopin/auth-core`: `canManageBusiness`.
  - `@joapozzo/design-tokens`: `gradients`, con `brand.colors` y `brand.locations` como
    tupla `as const`. El archivo es generado: hay que agregarlo en `loopin-design-system`
    y regenerar.
- **Qué reusar:** la web ya tiene casi todo esto alineado con el back, en
  `src/types/domain/*`, `src/api/endpoints/*`, `src/lib/business/plan/*`,
  `src/lib/business/staff/*` y `src/components/modals/cupon-step3-promocion/benefitFormState.ts`.
  - No tienen equivalente en la web: `CODIGO_ESTADO`, `COMPRA_ESTADO`,
    `PRODUCTO_TIPO_FISICO`, `EncargadoProducto`, `LimiteUsoItem` y los `*FormSchema`.
  - Al portar algo de la web, conviene llevarlo a `packages/` y que la web lo importe de
    ahí, en lugar de duplicarlo.

**A-02. Lado cliente: existe, pero en una versión más vieja.** Está en
`origin/feature/mobile-client-foundation`.

- **Qué hay que traer de ahí:**
  - `packages/api-client/src/`: `commerce-api.ts`, `credentials-api.ts`,
    `history-api.ts`, `lookups-api.ts`.
  - `packages/api-contracts/src/`: `catalog.ts`, `commerce.ts`, `credentials.ts`,
    `history.ts`, `lookups.ts`, `register.ts`, `terminos.ts`.
  - `packages/auth-core/src/`: `passwordPolicy.ts` y `roleWhitelist.ts`. `onboarding.ts`
    no: ver C-02.
  - Los métodos de `ClienteApi`: `getTerminosActual`, `getTerminosEstado`,
    `aceptarTerminos`, `registerCliente`, `updateProfile`, `getClienteCoupons`,
    `generateClienteCoupon`, `redeemPointsCode`, `deactivateCliente` y
    `reactivateCliente`.
  - Las keys de `query-core`: `cliente.coupons`, `cliente.redemptionHistory`,
    `commerce.publicProducts`, `commerce.publicPromotions` y `mobileStaleTime.coupons`.
- **Desfase con la app:** en esa rama `APP_ROLE_WHITELIST.mobile` es `['cliente']`, y
  `mobile/src/auth/roleWhitelist.test.ts` espera `['cliente','encargado','operativo']`
  (ver E-01).
- **No traer** `packages/*/node_modules`: esa rama trackea 1192 archivos de ahí.
- **No traer** `packages/api-client/src/errors.test.ts`: prueba el parseo viejo y usa
  vitest (ver A-07).
- **No traer** `packages/auth-core/src/onboarding.test.ts`: usa vitest (A-07) y prueba
  `onboarding.ts`, que decide por texto y no se trae (C-02).
- **Tests de mobile que fallan por estos símbolos** (sin puntero, están en la tabla):
  `passwordPolicy.test.ts`, `clienteApiCoupons.test.ts`, `commerceMapper.test.ts`,
  `commerceDetailMapper.test.ts`, `clienteCouponMapper.test.ts`,
  `credentialContracts.test.ts`, `credentialMapper.test.ts`, `historyMapper.test.ts`,
  `clienteBootstrap.test.ts`, `roleWhitelist.test.ts`.
- Para combinar con lo que ya hay en `packages/`, ver la sección B.

**A-03. `mobile/src/components/ui/LoadingState.tsx` borrado.** `0275799` lo borró, pero
`mobile/src/components/ui/index.ts` lo exporta y varias pantallas lo usan, así que Metro no
arma el bundle. Se recupera así:

```bash
git show 0275799^:mobile/src/components/ui/LoadingState.tsx > mobile/src/components/ui/LoadingState.tsx
```

**A-04. Dos versiones de `@types/react`.** Son los 442 errores TS2786 de JSX.

- **Versiones:** la raíz usa `@types/react` 18.3 (con `react` 19.2) y mobile usa 19.0.
- **Por dónde entra la 18 al typecheck de mobile:**
  - por la inclusión automática de `../node_modules/@types`;
  - por los `.d.ts` de `@tanstack/react-query`, que buscan `react` subiendo carpetas.
- **Por qué rompe:** la 18 declara el `namespace JSX` global y Expo compila con
  `"jsx": "react-native"`.
- **En ejecución no pasa,** porque `metro.config.js` ya fuerza `react` desde mobile.
- **Fix propuesto** (hay que probarlo), en `mobile/tsconfig.json`:
  - `"types": ["react"]`;
  - en `paths`, `"react": ["./node_modules/@types/react"]` y
    `"react/*": ["./node_modules/@types/react/*"]`, igual que el mapeo de `zod`.
  - Con `"types"` solo no alcanza.
- **Alternativa:** subir `@types/react` y `@types/react-dom` de la raíz a 19. Toca la web y
  hay que validarlo con `pnpm run verify`.

**A-05. Falta una dependencia.** `@testing-library/react-native` no está en
`mobile/package.json` y lo usa `mobile/src/components/ui/__tests__/Button.test.tsx`. Hay
que agregarla o excluir ese test del `tsconfig` (vitest no lo corre: solo incluye
`*.test.ts`).

**A-06. Fixture desactualizado.** Al fixture de
`mobile/src/features/coupons/productCouponGeneration.test.ts` le faltan `initials`,
`sucColor` e `imageUrl`.

**A-07. Tests cruzados entre jest y vitest.**

- `mobile/vitest.config.ts` incluye `../packages/api-client/src/**/*.test.ts` y
  `../packages/auth-core/src/**/*.test.ts`. Eso agarra
  `packages/api-client/src/__tests__/client.test.ts`, que es de jest (`jest.fn`), y falla
  en `pnpm test` de mobile.
- Al revés: el jest de la raíz, que corre en el `verify` del CI, toma cualquier
  `*.test.ts` de `packages/`. Un test con `import { vi } from 'vitest'` ahí rompe el CI.
- Hay que elegir un solo runner para `packages/`, o excluir cada carpeta del otro.

**A-08. El CI no typechequea mobile.** El `tsconfig` de la raíz excluye `mobile` y
`packages`, por eso estos 835 errores no rompen el CI. Cuando compile, conviene sumar
`pnpm --filter @loopin/mobile typecheck` al workflow.

## B. Cómo combinar los paquetes compartidos

`packages/` lo usan la web y mobile. Lo que está hoy en `test` tiene el contrato de errores
nuevo y la web depende de eso: al traer código de otra rama o de tu copia local, no lo
pises.

**B-01. `api-contracts/src/api-error.ts` y `error-codes.generated.ts`: conservar los de
`test`.**

- `api-error.ts` lee Problem Details: `isApiProblem`, `extractApiErrorMessage` (agrega el
  código de soporte en `INTERNAL_ERROR`), `readApiErrorCode`, `readApiFieldErrors`,
  `categoryFor`, `withSupportCode` y los mensajes genéricos.
- `error-codes.generated.ts` lo genera `Loopin/scripts/export_error_codes.py`: no se edita
  a mano.
- Conservar el `apiDomainErrorCodeSchema` de `test` (18 categorías: de él dependen
  `ApiDomainErrorCode` y `ApiDomainError`). No traer la versión de 20 valores de la rama
  foundation, que mezcla categorías con códigos del back (`ACCOUNT_INACTIVE`,
  `RECENT_LOGIN_REQUIRED`, `USER_INACTIVE`, `SERVICE_UNAVAILABLE`): esos se leen de
  `apiCode` (C-01).

**B-02. `api-client`.**

- **`errors.ts`: conservar el de `test`.** `ApiDomainError` trae `code` (la categoría),
  `apiCode` (el código del back), `params`, `requestId` y `fieldErrors`, más
  `apiErrorMessage(error, fallback)`. El `errors.ts` de la rama foundation trae
  `extractMessage`, `readDetailCode` y `resolveApiErrorCode`, que leían `detail.code` y
  `detail.mensaje`, y usa el `apiDomainErrorCodeSchema` de 20 valores: no traer nada de eso.
- **`client.ts`: combinar.** Queda el parseo de `test` y se suman `put`, `delete`, `patch`,
  multipart (`FormData`) y `post` sin body. Las clases del encargado los necesitan; hoy
  solo hay `get` y `post` en JSON.

**B-03. `auth-core/src/index.ts`: combinar.**

- **Mantener todos los exports de `firebaseErrors`** (`firebaseAuthErrorMessage`,
  `firebaseAuthErrorCode`, `isBlockingFunctionError`, `isEmailNotVerifiedBlockingError`,
  `isExpiredActionCodeError`, `isUnusableActionLinkError`...). Si falta uno, se rompe el
  build de la web, que los importa en:
  - `src/lib/auth/authErrorMessage.ts`;
  - `src/app/auth/useResetPasswordFlow.ts` y `src/app/auth/useVerifyEmailFlow.ts`;
  - `src/app/forgot-password/ForgotPasswordPageClient.tsx`;
  - `src/hooks/register/step1/registerStep1AuthError.ts`;
  - `src/hooks/useLoginForm.ts`;
  - `src/lib/auth/__tests__/firebaseErrors.test.ts`.
- **Sumar** `roleWhitelist`, con los roles que se decidan en E-01 y el mensaje de admin
  con "administrador", `passwordPolicy` y `canManageBusiness`. Que `isClienteRole` y
  `assertClienteRole` no queden duplicados.
- **`MOBILE_CLIENT_HOME_ROUTE`** pasa a `'/(cliente)/(tabs)/home'`. Nadie lo importa hoy.

**B-04. `api-contracts`.**

- **`codigos.ts`:** se queda como en `test`. Para el cupón de cumpleaños el back manda solo
  los campos `cod_prom_*` (más `pro_url_foto` y `suc_nom`): el texto sale de la
  promoción, no del producto.
- **`mobile/src/features/coupons/birthdayCouponMapper.ts`:** hoy lee `cod_prom_nom` con
  fallback a `pro_nom` y `cod_prom_tyc` con fallback a `pro_tyc` (de ahí sus errores
  TS2345). Hay que sacar esos fallbacks, que el back nunca manda, en vez de agregar
  `pro_nom` y `pro_tyc` al contrato.
- **Puntos:** mobile usa las dos familias, `CanjearCodigoPuntos*` (en `useCanjes.ts`) y
  `RedeemPointsCode*` (cliente). Hay que conservar las dos.
- **`cliente.ts`:** combinar (`cli_id` más `clienteEstadoMensajeResponseSchema`).
- **`index.ts` de cada paquete:** la unión de los exports.

**B-05. `design-tokens` y `package.json` de los paquetes: conservar los de `test`.**

- `design-tokens/src/index.ts` es generado por `loopin-design-system` y tiene la paleta
  nueva (`colors.brand`, que mobile usa). `gradients` se agrega en el generador (A-01).
- Los `package.json` también quedan como están:
  - los nombres `@joapozzo/*`;
  - `publishConfig`;
  - el `build` de la raíz;
  - `.github/workflows/publish-ui-client.yml`;
  - `transpilePackages` en `next.config.ts`.
- Metro, `mobile/tsconfig.json` y `mobile/vitest.config.ts` ya apuntan a `src`, así que
  no hace falta cambiar `main` ni `exports`.
- No borrar `packages/ui-client`: la web lo importa.

**B-06. Sin `node_modules`.** No traer `node_modules` de ninguna rama.

**B-07. Tests de `packages/`.** Corren en el jest de la raíz: ver A-07.

## C. Errores en mobile

El back responde todo error como Problem Details:

```json
{ "type": "...", "title": "...", "status": 409, "code": "PROMO_CODE_TAKEN",
  "detail": "Ese código ya está en uso. Elegí otro.", "instance": "/codigos_promocion",
  "request_id": "7f3c2a9e04b1",
  "errors": [{ "campo": "cod_prom_publico", "code": "PROMO_CODE_TAKEN", "detail": "..." }] }
```

- **`detail`:** ya está escrito para el usuario.
- **`code`:** es estable.
- **Catálogo de códigos:** está en `Loopin/src/app/api/error_codes.py` y se exporta a
  `packages/api-contracts/src/error-codes.generated.ts`.
- **Reglas:** están en la sección "Errores" de `AGENTS.md`.
  - Decidir siempre por código, nunca por el texto.
  - Marcar el campo con `errors[].campo`.
  - Mostrar el `detail`.

**C-01. Comparar `apiCode`, no `error.code`.** Con `packages/` de `test`, `error.code` es
la categoría (`FORBIDDEN`, `CONFLICT`...) y el código del back está en `error.apiCode`.

- **Estas comparaciones dejan de funcionar:**
  - `mobile/src/auth/session.ts`: `error.code === 'ACCOUNT_INACTIVE'`, en dos lugares.
  - `mobile/src/auth/AuthSessionProvider.tsx`: `RECENT_LOGIN_REQUIRED`. Todo 401 llega como
    `UNAUTHENTICATED`. También la comparación de inactivo.
  - `mobile/src/auth/clienteInactive.ts`: `USER_INACTIVE` y `ACCOUNT_INACTIVE`.
  - `mobile/src/utils/planLimitError.ts`: `PLAN_FEATURE_NOT_AVAILABLE`. Esta queda muerta
    pero no rompe nada: la misma línea compara `FEATURE_NOT_INCLUDED`, que es la categoría
    de ese código. El problema real de ese archivo es C-03.
  - `mobile/src/auth/session.test.ts`.
- **TypeScript las marca** (TS2367 y TS2322) cuando los paquetes compilan.

**C-02. No decidir por el texto del error.**

- **`auth-core/onboarding.ts`, de la rama foundation:** `isEmailNotVerifiedReason`,
  `isAccountInactiveReason` e `isIncompleteClienteOnboardingReason` buscan palabras en el
  mensaje. Se usan en:
  - `mobile/src/auth/signInOutcome.ts`;
  - `mobile/app/(auth)/login.tsx`;
  - `mobile/src/auth/authErrors.ts` (`mapAuthIssue`, que además busca `'expir'`,
    `'panel web'`, `'negocio'`...).
- **Qué hacer:** reemplazarlos por decisiones según `apiCode` y no traer `onboarding.ts`.
- **Otros lugares que comparan texto:**
  - `mobile/src/features/register-encargado/encargadoSetup.ts`: busca `'ya tiene un
    negocio'`. Hay que usar `BUSINESS_ALREADY_EXISTS`.
  - `mobile/app/(auth)/forgot-password.tsx`: compara `message.startsWith('Si el email
    existe')`. Hay que usar `firebaseAuthErrorCode(error) === 'auth/user-not-found'`.
- **Casos rotos hoy con el back actual:**
  - `EMAIL_NOT_VERIFIED` (403) dice "Verificá tu email…", no contiene "verificado" y
    termina en la pantalla de acceso no disponible.
  - `USER_NOT_REGISTERED` (404) no lleva al onboarding.
  - `RECENT_LOGIN_REQUIRED` dice "…para reactivar tu cuenta" y se toma como cuenta
    inactiva.
  - `BUSINESS_ALREADY_EXISTS` dice "comercio", no "negocio", y el usuario queda trabado
    en vez de ir al panel.
- Lo que no viene del back (`EXPO_PUBLIC_FIREBASE`, `RNGoogleSignin`, `TurboModule`) se
  puede quedar.
- Para reusar en la web: `src/lib/auth/encargadoSetup.ts`.

**C-03. `mobile/src/utils/planLimitError.ts` toma cualquier `CONFLICT` como límite del
plan.**

- **Muestra "Alcanzaste el límite…" ante:** `PROMO_CODE_TAKEN`,
  `POINTS_COUPON_NAME_TAKEN`, `CARD_INACTIVE`, `BIRTHDAY_PROMO_ALREADY_EXISTS`,
  `BIRTHDAY_SETUP_INCONSISTENT`, `PRODUCT_TYPE_NOT_SUPPORTED`, `CONCURRENT_UPDATE` y
  `USER_INACTIVE` (una venta a un cliente dado de baja dice "Alcanzaste el límite de
  ventas…").
- **Dónde se usa:**
  - `mobile/app/(encargado)/ventas/nuevo.tsx`;
  - `cupones/nuevo.tsx` (promoción y puntos);
  - `cupones/cumpleanos/nuevo.tsx`;
  - `productos/nuevo.tsx`;
  - `equipo/nuevo.tsx`.
- **Además:**
  - Su texto fijo ignora `params.etiqueta` y `params.limite_valor`.
  - El alta de producto común (`productos/nuevo.tsx`) nunca da límite:
    `productos_publicados_max` se controla al publicar. El de cumpleaños sí controla
    `productos_cumpleanios_max` al crearlo.
- **Qué hacer:** decidir solo por `PLAN_LIMIT_REACHED` y `PLAN_FEATURE_NOT_AVAILABLE`.
  Para reusar: `src/lib/business/plan/handlePlanLimitMutationError.ts`.

**C-04. Otras decisiones por categoría o por status.**

- `mobile/src/hooks/encargado/useCupones.ts` toma cualquier `NOT_FOUND` como "cumpleaños
  no configurado". Tiene que decidir por `BIRTHDAY_PRODUCT_MISSING` y
  `BIRTHDAY_PROMO_MISSING`. Para reusar:
  `src/lib/business/promotions/isCumpleanosSinConfigurar.ts`.
- `mobile/src/auth/session.ts` toma cualquier 404 como "completá tu registro" y lee mal
  `ENCARGADO_SETUP_PENDING` y `BRANCH_NOT_FOUND`.
- `mobile/src/auth/AuthSessionProvider.tsx` (reactivar) y
  `mobile/app/(cliente)/(tabs)/perfil/soporte.tsx` tratan igual todos los 503, pero son
  distintos:
  - `CHANGE_SYNC_PENDING`: el cambio se guardó y falta sincronizar.
  - `MAINTENANCE` y `SERVICE_UNAVAILABLE`: no se guardó nada.
- El predicado de `mobile/src/auth/clienteInactive.ts` nunca matchea. Un cliente dado de
  baja recibe `FORBIDDEN` en los endpoints de cliente, nunca `USER_INACTIVE` (que es del
  encargado operando sobre un cliente) ni `ACCOUNT_INACTIVE` (que solo sale de `POST
  /usuarios/login`). Lo usan `mobile/src/auth/useRedirectOnClienteInactive.ts` y, a
  través de él, `useCreateClienteCredential.ts`, `useGenerateClienteCoupon.ts` y
  `useRedeemPointsCode.ts` (`mobile/src/hooks/cliente/`): al corregir el predicado, hay que
  revisar ahí la redirección a reactivar.

**C-05. El canje esconde el motivo.** `mobile/app/(encargado)/canjes/nuevo.tsx` descarta
con `catch {}` el error de la validación como cupón de cliente y prueba como promoción.
Si el cupón estaba canjeado (`COUPON_ALREADY_REDEEMED`), el encargado ve "No encontramos
esa promoción". Solo hay que probar como promoción ante `COUPON_NOT_FOUND`. Para reusar:
`src/lib/business/canje/resolveCanjeValidationError.ts`.

**C-06. Errores de Firebase.**

- **Reemplazar los mapeadores propios** por `firebaseAuthErrorMessage(error, flow)` de
  `packages/auth-core/src/firebaseErrors.ts`, que tiene un flujo por operación:
  - `mapFirebaseAuthError` y `mapPasswordResetError`, de `mobile/src/auth/authErrors.ts`;
  - `mapFirebaseRegisterError`, de `mobile/src/features/register/clienteRegisterForm.ts`.
- **Esos mapeadores no cubren:**
  - `invalid-login-credentials`, `missing-password`;
  - `timeout`, `user-token-expired`, `requires-recent-login`;
  - `account-exists-with-different-credential`, `quota-exceeded`;
  - los de configuración;
  - la blocking function de email sin verificar (`isEmailNotVerifiedBlockingError`).

  Sin un código conocido muestran el texto en inglés del SDK.
- **Códigos propios de mobile:** `mobile/src/auth/authService.ts` tira cuatro códigos que el
  catálogo de `auth-core` no conoce: `auth/google-sign-in-cancelled`,
  `auth/google-oauth-not-configured`, `auth/google-development-build-required` y
  `auth/google-token-missing`. Antes de reemplazar `mapFirebaseAuthError` hay que
  cubrirlos: sumarlos al flujo `google` del catálogo o resolverlos en mobile antes de
  llamar a `firebaseAuthErrorMessage`. Si no, cancelar el selector de Google muestra el
  genérico "No pudimos iniciar sesión con Google…". Textos para el usuario, sin palabras
  técnicas (C-12), por ejemplo:
  - cancelado: "Cancelaste el inicio de sesión con Google.";
  - los tres de configuración: "El inicio con Google no está disponible en esta versión
    de la app. Entrá con tu email y contraseña."
- **Flujo equivocado** en `mobile/src/features/register-encargado/useEncargadoRegisterController.ts`:
  - el error de Google usa el de crear cuenta: corresponde `google`;
  - los reenvíos también: corresponde `resendVerification`.
- **Mensajes crudos que no pasan por ningún mapeador:**
  - el `reload()` en `mobile/app/(auth)/register.tsx` y en `useEncargadoRegisterController.ts`;
  - la inicialización y la reactivación en `AuthSessionProvider.tsx`;
  - `refreshSession`, que además no tiene `catch`.
- **Combinación con la API:** para errores que pueden ser de Firebase o de la API, como
  en `mobile/app/(auth)/reactivate.tsx`, la web usa `src/lib/auth/authErrorMessage.ts`:
  primero el código de Firebase y si no el mensaje de la API. Conviene moverlo a
  `packages/auth-core`.

**C-07. Errores que no se muestran.**

- `mobile/src/context/OverlayContext.tsx` (`handleConfirm`) tiene `try/finally` sin
  `catch`. Un error dentro de una confirmación no se ve. Pasa en:
  - anular venta (`SALE_ALREADY_CANCELLED`);
  - dar de baja staff (`LAST_ACTIVE_ENCARGADO`, `STAFF_SELF_DEACTIVATION`);
  - eliminar producto;
  - cancelar la suscripción.
- Además, las llamadas dentro de esas confirmaciones no manejan el error: `handleAnular`
  en `mobile/app/(encargado)/ventas.tsx` y `handleDelete` en
  `mobile/app/(encargado)/productos/[id]/editar.tsx` hacen `await mutateAsync` sin `catch`.
- `mobile/app/(cliente)/(tabs)/explorar.tsx`: `handleAdherir` hace `try/finally` sin
  `catch`, y el `onError` de `useCreateClienteCredential` solo redirige a los inactivos.
  Una adhesión rechazada (sin conexión, conflicto) no muestra nada.
- Mutaciones sin `onError`:
  - `mobile/app/(encargado)/equipo.tsx`: reactivar staff, que puede dar
    `PLAN_LIMIT_REACHED`.
  - `mobile/app/(encargado)/config.tsx`: sincronizar la suscripción.
- `mobile/app/(auth)/forbidden.tsx`: "Revalidar acceso" no avisa si falla.
- `mobile/src/query/client.ts` no tiene un `onError` global:
  - un 401 a mitad de sesión no cierra la sesión;
  - las queries reintentan ante errores 4xx.

**C-08. Textos fijos que tapan el motivo del back.**

- **Login:** `mobile/app/(auth)/login.tsx` muestra "No pudimos validar tu acceso…" y oculta
  `MAINTENANCE` e `INTERNAL_ERROR`.
- **Términos:** `register.tsx`, `register-comercio.tsx` y
  `useEncargadoRegisterController.ts` muestran un texto fijo cuando no cargan.
- **Listas del encargado:** `cupones.tsx`, `ventas.tsx`, `productos.tsx`, `canjes.tsx`,
  `dashboard.tsx`, `equipo.tsx`, `clientes.tsx` y `clientes/[id]/historial.tsx` muestran un
  título fijo y no ofrecen reintentar, salvo `clientes.tsx`.
- **Cumpleaños:**
  - `cupones/cumpleanos/renovar.tsx`: ante cualquier error dice "No hay cupón configurado".
  - `mobile/src/features/coupons/CumpleanosConfigCard.tsx`: tapa, por ejemplo, el
    "Escribinos" de `BIRTHDAY_SETUP_INCONSISTENT`.
  - `mobile/src/features/coupons/createCumpleanosFromTemplate.ts`: se traga los errores al
    publicar y dice "quedó en borrador".
- **Registro del comercio:** `mobile/src/features/register-encargado/encargadoSetup.ts`
  (`getEncargadoSetupStatus`) se traga todos los errores, incluido un 500.
- **Reactivación:** `mobile/app/(auth)/reactivate.tsx` muestra un `errorMessage` viejo,
  porque queda capturado en el render.
- **Para reusar:** `apiErrorMessage` (`packages/api-client`). En la web, el patrón es
  `QueryErrorState`: qué no se pudo cargar, el motivo y "Reintentar".

**C-09. `error.message` crudo (unos 35 lugares).** Puede ser técnico:

- el `TypeError` "Network request failed";
- "La API devolvió una respuesta inesperada";
- HTML de un proxy.

**Qué hacer:** usar `apiErrorMessage(error, fallback)`, que convierte los de red en el
mensaje de conexión.

- **Hooks de cliente:** los 12 de `mobile/src/hooks/cliente/`.
- **Pantallas:** `comercios/[commerceId].tsx`, `(tabs)/home.tsx`, `(tabs)/cupones.tsx`,
  `perfil/index.tsx`, `perfil/datos.tsx`, `perfil/soporte.tsx` y `(auth)/terminos.tsx`.
- **Registro:** `register.tsx` y `useEncargadoRegisterController.ts`.
- **Otros:**
  - `mobile/src/features/register-encargado/LocationPickerField.tsx`, que además arma un
    texto con el status;
  - `createCumpleanosFromTemplate.ts`.

**C-10. Errores por campo.** Ninguno de los 12 formularios marca el campo que rechaza el
back (`errors[].campo`).

- **Registro:**
  - registro de cliente (`register.tsx`);
  - registro de encargado y de comercio (`useEncargadoRegisterController.ts`).
- **Perfil y configuración:**
  - perfil (`perfil/datos.tsx`, `ProfileEditCard.tsx`);
  - configuración (`config.tsx`: negocio, perfil y plan).
- **Productos y cupones:**
  - producto (`productos/nuevo.tsx`, `productos/[id]/editar.tsx`);
  - cupón de promoción y de puntos (`cupones/nuevo.tsx`) y su edición
    (`cupones/[id]/editar.tsx`);
  - cumpleaños (`cupones/cumpleanos/nuevo.tsx`, `renovar.tsx`).
- **Operación:** venta (`ventas/nuevo.tsx`), canje (`canjes/nuevo.tsx`) y alta de miembro
  (`equipo/nuevo.tsx`).

**Ejemplos de lo que el back marca:**

- `DNI_ALREADY_REGISTERED` en `usu_dni`;
- `TICKET_ALREADY_REGISTERED` en `com_nro_ticket`;
- `PROMO_CODE_TAKEN` en `cod_prom_publico`;
- `PRODUCT_POINTS_REQUIRED` en `pro_puntos_canje`.

**Para reusar:**

- `readApiFieldErrors` (`packages/api-contracts`), o `ApiDomainError.fieldErrors`;
- `mapServerFieldErrors`, `isFullyMarked` y `serverFieldMessage` de
  `src/lib/forms/applyServerErrors.ts`, que no dependen de React Hook Form y conviene
  mover a `packages/`.

**C-11. Sesión.**

- `TYC_ACCEPTANCE_REQUIRED` (403) sale en cualquier mutación con términos viejos, pero el
  chequeo de términos de `mobile/src/auth/session.ts` es solo para cliente: el encargado
  queda trabado con un aviso.
- `INTERNAL_ERROR` sale sin el código de soporte. `extractApiErrorMessage` lo agrega.
- Un cliente dado de baja a mitad de sesión ve "No tenés permisos…" en vez de ir a
  reactivar (ver C-04).

**C-12. Tono de los textos.** Español rioplatense con voseo, tildes y sin palabras
técnicas, como el back.

- **Persona:** 33 textos "No se pudo…" impersonales en 24 archivos. El back dice "No
  pudimos… Intentá de nuevo en unos minutos". Esta viñeta no va por puntero: se buscan
  con `git grep -n "No se pud" -- mobile/`. El resto de C-12 sí lleva puntero.
- **Sin tilde:**
  - `session.ts`: "Correo electronico no verificado";
  - `mobile/src/hooks/encargado/useRequestBusinessPublication.ts`.
- **Telegráficos:** `cupones/cumpleanos/nuevo.tsx` y `renovar.tsx` ("Código: mayúsculas…",
  "Usos máximos inválidos.").
- **Formato de fecha:** `clienteRegisterForm.ts` dice "AAAA-MM-DD" en un campo que se
  escribe DD/MM/AAAA.
- **Palabras técnicas visibles** ("Firebase", "backend", "OAuth", "Expo Go") en:
  - `register.tsx`, `useEncargadoRegisterController.ts`;
  - `perfil/index.tsx`, `authErrors.ts`, `clienteRegisterForm.ts`;
  - `AuthSessionProvider.tsx`;
  - `mobile/src/hooks/encargado/useClienteCompraSearch.ts`.
- **Desactualizado:** `authErrors.ts` dice "la app mobile es solo para clientes".

## D. Validaciones y payloads

El back es la fuente de las reglas: `Loopin/src/utils/validators.py` y los `schemas.py` de
cada módulo. La web ya las repite en `src/lib/validation/` (`limits.ts`, `phone.ts`,
`birthDate.ts`, `documento.ts`), que se pueden mover a `packages/` para compartirlas.

**D-01. CUIL o CUIT del encargado.**
`mobile/src/features/register-encargado/managerForm.ts` acepta un "DNI / CUIT" de 7
dígitos o más. El back exige CUIL o CUIT de 11 dígitos con prefijo válido y dígito
verificador. Para reusar: `src/lib/validation/documento.ts`.

**D-02. Username repetido.** `mobile/src/features/register/clienteRegisterForm.ts` arma el
username como nombre más apellido, sin sufijo. Dos personas con el mismo nombre reciben
`USERNAME_TAKEN` en cada intento. La web y el registro de encargado agregan dígitos
aleatorios.

**D-03. Alta de producto.** `mobile/app/(encargado)/productos/nuevo.tsx` marca `pro_tyc`
como "(opcional)" y no lo manda si está vacío, pero el back lo exige (422). También manda
`cat_tip_id` y `pro_activo`, que el back ignora: la categoría queda en 3.

**D-04. Edición de producto.**

- `mobile/src/hooks/encargado/useProductos.ts` llama a `api.updateProducto(id, formData)`
  con la foto nueva. La clase no existe todavía (A-01): si se porta de la web
  (`src/api/endpoints/producto.ts`, que hace `putFormData` al `PUT /productos/{id}`),
  falla, porque ese `PUT` recibe JSON (`ProductoUpdate`). La foto se cambia con
  `POST /productos/foto?id=`.
- `mobile/app/(encargado)/productos/[id]/editar.tsx` no valida números: vacío se manda
  como 0 y texto como `null`. Tampoco exige al menos 1 punto en un producto común
  (`PRODUCT_POINTS_REQUIRED`).
- `mobile/app/(encargado)/productos.tsx` deja abrir en edición los productos de
  cumpleaños, y el back responde `BIRTHDAY_PRODUCT_NOT_EDITABLE`.

**D-05. Teléfono.**

- **Lo que acepta mobile:** de 8 a 15 dígitos. Lo pide obligatorio en el registro de
  cliente, el perfil y el comercio, y opcional en el encargado (`managerForm.ts`).
- **Lo que exige el back:** 10 dígitos después de sacar lo que no es dígito y los
  prefijos `549`, `54` o `0` (código de área sin 0 y número sin 15). Es opcional en
  usuario y obligatorio en sucursal.
- **Archivos:**
  - `clienteRegisterForm.ts`, `mobile/src/features/profile/profileEditForm.ts`;
  - `managerForm.ts`, `mobile/src/features/register-encargado/businessForm.ts`;
  - el perfil del encargado en `config.tsx`, que no valida nada.
- **Para reusar:** `src/lib/validation/phone.ts`.

**D-06. Fecha de nacimiento.** `clienteRegisterForm.ts` solo valida el formato con una
regex. El back exige una fecha real, no futura y de hasta 130 años. Para reusar:
`src/lib/validation/birthDate.ts`.

**D-07. Ejemplo inválido.** El ejemplo del cupón de puntos en
`mobile/app/(encargado)/cupones/nuevo.tsx` es "PUNTOS-VERANO", y el back solo acepta
`[A-Z0-9]{3,40}`, sin guion.

**D-08. Editar un cupón vencido.** `mobile/app/(encargado)/cupones/[id]/editar.tsx` manda
siempre la fecha de vencimiento. Si el cupón ya venció y no se cambia la fecha, el back
responde `EXPIRATION_DATE_IN_PAST`. Hay que mandarla solo si cambió.

**D-09. Operativo.**

- El operativo entra a todas las pantallas de encargado (`mobile/app/(encargado)/_layout.tsx`).
- Recibe 403 al crear, editar o borrar productos y cupones, y en equipo, dashboard,
  suscripción y su perfil (`PUT /usuarios/cliente`). Los listados de productos y cupones
  sí los puede leer (el back usa `require_negocio`).
- El único control por rol está en `mobile/src/hooks/encargado/usePlanEcosystem.ts`.

**D-10. Largos máximos sin validar.** Dan 422 con textos largos.

- **Nombres de hasta 50 caracteres:** en el registro de encargado se descubre recién en
  el paso 2, con la cuenta ya creada.
- **Comercio:**
  - `neg_nom` y `suc_nom`: hasta 100.
  - `suc_dir`: hasta 200. `LocationPickerField.tsx` la reemplaza por la dirección larga
    de Nominatim, que puede pasarse.
- **Productos** (alta y edición): `pro_nom` hasta 100 y `pro_tyc` hasta 500.
  `productos/[id]/editar.tsx` no valida el largo del nombre; `productos/nuevo.tsx`
  depende de `productoCreateFormSchema`, que falta (A-01).
- **Cupones:**
  - `cod_prom_desc` de cumpleaños: hasta 50, en el alta y en la renovación.
  - Términos y condiciones de cupones: hasta 1024.
- **Búsqueda de cliente por nombre:** hasta 50 (`useClienteCompraSearch.ts`).

**D-11. Menores.**

- Mobile es más estricto que el back:
  - celular obligatorio en el registro de cliente y el perfil (el back lo deja vacío);
  - nombre con mínimo 2;
  - usos de cumpleaños hasta 100.000, en `cupones/cumpleanos/nuevo.tsx` y `renovar.tsx`
    (el back acepta hasta el máximo de INT).
- `mobile/src/features/coupons/pointsCodeRedemption.ts` no valida el formato del código.
- En `config.tsx`, "Nombre del negocio" edita `suc_nom`.
- `useCanjearCodigoPuntos` (`mobile/src/hooks/encargado/useCanjes.ts`) llama a
  `api.canjearCodigoPuntos`. Si `CanjeApi` se porta de la web (`src/api/endpoints/canje.ts`,
  `POST /codigos_puntos/canjear`), esa ruta es de cliente (`require_cliente`) y el
  encargado recibe 403. Hoy no se usa.
- Estas reglas viven en schemas que faltan (A-01), así que hay que revisarlas cuando
  existan, contra `src/lib/validation/limits.ts` y `src/types/domain/*`:
  - puntos y stock del producto;
  - usos de los cupones;
  - monto y ticket de la venta;
  - ticket del canje;
  - staff (contraseña: de 6 a 128 caracteres, con mayúscula y carácter especial);
  - sucursal;
  - suscripción.

## E. Alcance

**E-01. ¿Mobile es solo para clientes? Decisión pendiente del equipo.**

- **Lo documentado:**
  - `AGENTS.md`, sección "Mobile cliente-only": la app inicial es solo para clientes,
    sin encargado, operativo ni admin, y sin canjes offline.
  - `docs/MOBILE_CLIENT_APP_PLAN.md`, que esa sección nombra, no está en `test`. Está en
    `origin/feature/mobile-client-foundation`.
  - `mobile/README.md` también dice "cliente-only" y manda a leer ese plan y
    `docs/MOBILE_LOCAL_SMOKE_GUIDE.md`, que tampoco está en `test`: los dos viven en esa
    rama.
- **Lo que trae la app:**
  - registro de comercio (`mobile/app/(auth)/register-comercio.tsx`);
  - 19 pantallas de encargado (`mobile/app/(encargado)/`): ventas, canjes, productos,
    cupones, clientes, equipo, dashboard y configuración con plan y suscripción;
  - `session.ts` deja entrar a encargado y operativo.
- **Después de decidir:**
  - actualizar `AGENTS.md` y `mobile/README.md`;
  - traer o reescribir el plan mobile;
  - fijar `APP_ROLE_WHITELIST.mobile` (A-02, B-03);
  - resolver D-09.

## F. Qué reusar

- **Ya en `packages/`:**
  - `api-contracts/src/api-error.ts`: `isApiProblem`, `extractApiErrorMessage`,
    `readApiErrorCode`, `readApiFieldErrors`, `categoryFor`, `withSupportCode`,
    `GENERIC_ERROR_MESSAGE` y `NETWORK_ERROR_MESSAGE`.
  - `api-contracts/src/error-codes.generated.ts`: `API_ERROR_CODES`, `ApiErrorCode` e
    `isApiErrorCode`, para tipar las comparaciones con `apiCode`.
  - `api-client`:
    - `ApiDomainError` e `isApiDomainError`;
    - `apiErrorMessage(error, fallback)`;
    - `ApiClient`, para extender (B-02), no copiar.
  - `auth-core/src/firebaseErrors.ts`:
    - `firebaseAuthErrorMessage` y `firebaseAuthErrorCode`;
    - `isEmailNotVerifiedBlockingError` y `EMAIL_NOT_VERIFIED_MESSAGE`;
    - `isExpiredActionCodeError` e `isUnusableActionLinkError`.
- **En la web, para mover a `packages/`:**
  - `src/lib/auth/authErrorMessage.ts` (`authErrorMessage`, `resendVerificationFailure`).
  - `src/lib/forms/applyServerErrors.ts` (`mapServerFieldErrors`, `isFullyMarked`,
    `serverFieldMessage`). Lee `{campo, detail}` y `packages` entrega
    `{field, message}`: hace falta un adaptador chico.
  - `src/lib/ui/notifyError.ts` (`errorMessageOf`).
  - `src/lib/validation/*`.

## Cómo verificar

- **Mobile:** `cd mobile && pnpm exec tsc --noEmit` sin errores, y `pnpm test` (vitest).
- **Web:** `pnpm run verify` en la raíz (lint, build y jest), porque `packages/` es
  compartido.
- **Contra el back de `testing`, con errores reales:**
  - un código de promoción repetido muestra su motivo, no "límite del plan";
  - un DNI ya registrado marca el campo;
  - un celular de 8 dígitos se rechaza antes de enviar;
  - un cupón ya canjeado dice que ya se canjeó.

## Archivos

Archivos con un pendiente y los IDs que les tocan. Los que no admiten comentario (JSON,
generados, tests) aparecen solo acá.

<!-- ARCHIVOS:INICIO -->
| Archivo | Pendientes | Puntero |
| --- | --- | --- |
| `mobile/app/(auth)/forbidden.tsx` | C-07 | sí |
| `mobile/app/(auth)/forgot-password.tsx` | C-02, C-06 | sí |
| `mobile/app/(auth)/login.tsx` | A-02, C-02, C-06, C-08 | sí |
| `mobile/app/(auth)/reactivate.tsx` | C-06, C-08 | sí |
| `mobile/app/(auth)/register-comercio.tsx` | C-08, E-01 | sí |
| `mobile/app/(auth)/register.tsx` | A-02, C-06, C-08, C-09, C-10, C-12 | sí |
| `mobile/app/(auth)/terminos.tsx` | A-02, C-09 | sí |
| `mobile/app/(cliente)/(tabs)/cupones.tsx` | C-09 | sí |
| `mobile/app/(cliente)/(tabs)/explorar.tsx` | C-07 | sí |
| `mobile/app/(cliente)/(tabs)/home.tsx` | C-09 | sí |
| `mobile/app/(cliente)/(tabs)/perfil/datos.tsx` | C-09, C-10 | sí |
| `mobile/app/(cliente)/(tabs)/perfil/index.tsx` | C-09, C-12 | sí |
| `mobile/app/(cliente)/(tabs)/perfil/soporte.tsx` | C-04, C-09 | sí |
| `mobile/app/(cliente)/comercios/[commerceId].tsx` | C-09 | sí |
| `mobile/app/(encargado)/_layout.tsx` | D-09, E-01 | sí |
| `mobile/app/(encargado)/canjes.tsx` | C-08 | sí |
| `mobile/app/(encargado)/canjes/nuevo.tsx` | A-01, C-05, C-10 | sí |
| `mobile/app/(encargado)/clientes.tsx` | C-08 | sí |
| `mobile/app/(encargado)/clientes/[id]/historial.tsx` | C-08 | sí |
| `mobile/app/(encargado)/config.tsx` | A-01, C-07, C-10, D-05, D-10, D-11 | sí |
| `mobile/app/(encargado)/cupones.tsx` | A-01, C-08 | sí |
| `mobile/app/(encargado)/cupones/[id]/editar.tsx` | A-01, C-10, D-08, D-10 | sí |
| `mobile/app/(encargado)/cupones/cumpleanos/nuevo.tsx` | A-01, C-03, C-10, C-12, D-10, D-11 | sí |
| `mobile/app/(encargado)/cupones/cumpleanos/renovar.tsx` | C-08, C-10, C-12, D-10, D-11 | sí |
| `mobile/app/(encargado)/cupones/nuevo.tsx` | A-01, C-03, C-10, D-07, D-10 | sí |
| `mobile/app/(encargado)/dashboard.tsx` | C-08 | sí |
| `mobile/app/(encargado)/equipo.tsx` | C-07, C-08 | sí |
| `mobile/app/(encargado)/equipo/nuevo.tsx` | A-01, C-03, C-10 | sí |
| `mobile/app/(encargado)/productos.tsx` | C-08, D-04 | sí |
| `mobile/app/(encargado)/productos/[id]/editar.tsx` | C-07, C-10, D-04, D-10 | sí |
| `mobile/app/(encargado)/productos/nuevo.tsx` | A-01, C-03, C-10, D-03, D-10 | sí |
| `mobile/app/(encargado)/ventas.tsx` | A-01, C-07, C-08 | sí |
| `mobile/app/(encargado)/ventas/nuevo.tsx` | A-01, C-03, C-10 | sí |
| `mobile/src/api/client.ts` | A-01, A-02 | sí |
| `mobile/src/auth/AuthSessionProvider.tsx` | A-02, C-01, C-04, C-06, C-12 | sí |
| `mobile/src/auth/authErrors.ts` | A-02, C-02, C-06, C-12 | sí |
| `mobile/src/auth/authService.ts` | C-06 | sí |
| `mobile/src/auth/clienteInactive.ts` | C-01, C-04 | sí |
| `mobile/src/auth/session.ts` | A-01, A-02, C-01, C-04, C-11, C-12, E-01 | sí |
| `mobile/src/auth/signInOutcome.ts` | A-02, C-02 | sí |
| `mobile/src/auth/useRedirectOnClienteInactive.ts` | C-04 | sí |
| `mobile/src/components/auth/RegisterPasswordField.tsx` | A-02 | sí |
| `mobile/src/components/features/sales/ClienteCompraSearchField.tsx` | A-01 | sí |
| `mobile/src/components/ui/index.ts` | A-03 | sí |
| `mobile/src/context/OverlayContext.tsx` | C-07 | sí |
| `mobile/src/features/commerce/commerceDetailMapper.ts` | A-02 | sí |
| `mobile/src/features/commerce/commerceMapper.ts` | A-02 | sí |
| `mobile/src/features/coupons/CumpleanosConfigCard.tsx` | C-08 | sí |
| `mobile/src/features/coupons/CuponBenefitSection.tsx` | A-01 | sí |
| `mobile/src/features/coupons/birthdayCouponMapper.ts` | B-04 | sí |
| `mobile/src/features/coupons/clienteCouponInvalidation.ts` | A-02 | sí |
| `mobile/src/features/coupons/clienteCouponMapper.ts` | A-02 | sí |
| `mobile/src/features/coupons/createCumpleanosFromTemplate.ts` | A-01, C-08, C-09 | sí |
| `mobile/src/features/coupons/cuponEstado.ts` | A-01 | sí |
| `mobile/src/features/coupons/pointsCodeRedemption.ts` | A-02, D-11 | sí |
| `mobile/src/features/coupons/productCouponGeneration.test.ts` | A-06 | sí |
| `mobile/src/features/coupons/useCuponEstadoFlow.ts` | A-01 | sí |
| `mobile/src/features/credentials/credentialMapper.ts` | A-02 | sí |
| `mobile/src/features/history/historyMapper.ts` | A-02 | sí |
| `mobile/src/features/home/homeFeedMapper.ts` | A-01 | sí |
| `mobile/src/features/profile/ProfileEditCard.tsx` | A-02, C-10 | sí |
| `mobile/src/features/profile/profileEditForm.ts` | A-02, D-05, D-10 | sí |
| `mobile/src/features/register-encargado/LocationPickerField.tsx` | C-09, D-10 | sí |
| `mobile/src/features/register-encargado/businessForm.ts` | A-01, D-05, D-10 | sí |
| `mobile/src/features/register-encargado/encargadoSetup.ts` | A-01, C-02, C-08 | sí |
| `mobile/src/features/register-encargado/managerForm.ts` | A-01, D-01, D-05, D-10 | sí |
| `mobile/src/features/register-encargado/useEncargadoRegisterController.ts` | A-02, C-06, C-08, C-09, C-10, C-12 | sí |
| `mobile/src/features/register/clienteRegisterForm.ts` | A-02, C-06, C-12, D-02, D-05, D-06, D-10 | sí |
| `mobile/src/hooks/cliente/useBirthdayCoupons.ts` | A-02, C-09 | sí |
| `mobile/src/hooks/cliente/useClienteCardHistory.ts` | C-09 | sí |
| `mobile/src/hooks/cliente/useClienteCoupons.ts` | A-02, C-09 | sí |
| `mobile/src/hooks/cliente/useClienteCredentials.ts` | C-09 | sí |
| `mobile/src/hooks/cliente/useClienteProfile.ts` | C-09 | sí |
| `mobile/src/hooks/cliente/useClienteRedemptionHistory.ts` | A-02, C-09 | sí |
| `mobile/src/hooks/cliente/useCommerceDetail.ts` | A-02, C-09 | sí |
| `mobile/src/hooks/cliente/useCreateClienteCredential.ts` | A-02, C-04, C-07 | sí |
| `mobile/src/hooks/cliente/useExploreCommerces.ts` | C-09 | sí |
| `mobile/src/hooks/cliente/useGenerateClienteCoupon.ts` | A-02, C-04 | sí |
| `mobile/src/hooks/cliente/useHomeCatalog.ts` | A-02, C-09 | sí |
| `mobile/src/hooks/cliente/useHomeFeed.ts` | A-01, C-09 | sí |
| `mobile/src/hooks/cliente/useLookups.ts` | C-09 | sí |
| `mobile/src/hooks/cliente/usePromotionsCatalog.ts` | A-02, C-09 | sí |
| `mobile/src/hooks/cliente/useRedeemPointsCode.ts` | A-02, C-04 | sí |
| `mobile/src/hooks/cliente/useUpdateClienteProfile.ts` | A-02 | sí |
| `mobile/src/hooks/encargado/useBusinessConfig.ts` | A-01 | sí |
| `mobile/src/hooks/encargado/useCanjes.ts` | A-01, D-11 | sí |
| `mobile/src/hooks/encargado/useClienteCompraSearch.ts` | A-01, C-12, D-10 | sí |
| `mobile/src/hooks/encargado/useClientes.ts` | A-01 | sí |
| `mobile/src/hooks/encargado/useCupones.ts` | A-01, C-04 | sí |
| `mobile/src/hooks/encargado/useDashboard.ts` | A-01 | sí |
| `mobile/src/hooks/encargado/useHistorialTarjeta.ts` | A-01 | sí |
| `mobile/src/hooks/encargado/usePlanEcosystem.ts` | A-01, D-09 | sí |
| `mobile/src/hooks/encargado/usePlanLimitGate.ts` | A-01 | sí |
| `mobile/src/hooks/encargado/useProductos.ts` | A-01, D-04 | sí |
| `mobile/src/hooks/encargado/useRequestBusinessPublication.ts` | A-01, C-12 | sí |
| `mobile/src/hooks/encargado/useStaffList.ts` | A-01 | sí |
| `mobile/src/hooks/encargado/useSubscriptionCheckout.ts` | A-01 | sí |
| `mobile/src/hooks/encargado/useVentas.ts` | A-01 | sí |
| `mobile/src/query/client.ts` | C-07 | sí |
| `mobile/src/query/clienteBootstrap.ts` | A-02 | sí |
| `mobile/src/theme/tokens.ts` | A-01 | sí |
| `mobile/src/utils/cuponPromoBenefit.ts` | A-01 | sí |
| `mobile/src/utils/planLimitError.ts` | A-01, C-01, C-03 | sí |
| `mobile/src/utils/planLimits.ts` | A-01 | sí |
| `mobile/vitest.config.ts` | A-07 | sí |
| `packages/api-client/src/__tests__/client.test.ts` | A-07 | sí |
| `packages/api-client/src/client.ts` | B-02 | sí |
| `packages/api-client/src/cliente-api.ts` | A-02 | sí |
| `packages/api-client/src/errors.ts` | B-02 | sí |
| `packages/api-contracts/src/api-error.ts` | B-01 | sí |
| `packages/api-contracts/src/cliente.ts` | B-04 | sí |
| `packages/api-contracts/src/codigos.ts` | B-04 | sí |
| `packages/auth-core/src/firebaseErrors.ts` | B-03 | sí |
| `packages/auth-core/src/index.ts` | B-03 | sí |
| `packages/query-core/src/index.ts` | A-01, A-02 | sí |
| `mobile/tsconfig.json` | A-04 | no |
| `mobile/package.json` | A-05 | no |
| `mobile/src/components/ui/__tests__/Button.test.tsx` | A-05 | no |
| `mobile/src/auth/session.test.ts` | C-01 | no |
| `mobile/src/auth/roleWhitelist.test.ts` | A-02, E-01 | no |
| `mobile/src/auth/passwordPolicy.test.ts` | A-02 | no |
| `mobile/src/api/clienteApiCoupons.test.ts` | A-02 | no |
| `mobile/src/features/commerce/commerceMapper.test.ts` | A-02 | no |
| `mobile/src/features/commerce/commerceDetailMapper.test.ts` | A-02 | no |
| `mobile/src/features/coupons/clienteCouponMapper.test.ts` | A-02 | no |
| `mobile/src/features/credentials/credentialContracts.test.ts` | A-02 | no |
| `mobile/src/features/credentials/credentialMapper.test.ts` | A-02 | no |
| `mobile/src/features/history/historyMapper.test.ts` | A-02 | no |
| `mobile/src/query/clienteBootstrap.test.ts` | A-02 | no |
| `mobile/src/features/coupons/birthdayCouponMapper.test.ts` | B-04 | no |
| `mobile/src/auth/authErrors.test.ts` | C-02, C-06 | no |
| `mobile/src/auth/signInOutcome.test.ts` | C-02 | no |
| `packages/api-contracts/src/error-codes.generated.ts` | B-01 | no |
| `packages/design-tokens/src/index.ts` | A-01, B-05 | no |
| `packages/*/package.json` | B-05 | no |
| `tsconfig.json` | A-08 | no |
<!-- ARCHIVOS:FIN -->

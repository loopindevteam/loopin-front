# Hilo de features mobile cliente

Este documento ordena el trabajo mobile para avanzar sin copiar la web a ciegas.

Antes de ejecutar cualquier feature, leer también:

- `docs/MOBILE_SPECIALIZED_AGENTS.md`
- `docs/MOBILE_CLIENT_FLOW_QA.md`
- `docs/MOBILE_LOCAL_SMOKE_GUIDE.md`
- `docs/LOOPIN_INTELLIGENT_FEATURES_BACKLOG.md`

Para preparación nativa, legales, QA de release y publicación, la única fuente de verdad es:

- `docs/MOBILE_ROAD_TO_PUBLISH.md`

Regla base: cada feature se implementa en este orden:

1. contrato/API;
2. mapper/view-model;
3. query/hook;
4. estados mobile;
5. pantalla;
6. tests;
7. smoke en dispositivo/emulador.

Además, cada feature debe pasar por los agentes especializados:

- Product mobile.
- API/contracts.
- Cache/offline.
- UX nativa.
- Performance.
- Accessibility.
- QA.

## Criterios mobile obligatorios

- Offline: definir si la feature puede mostrar cache, bloquear acción o encolar mutation.
- Latencia: evitar pantallas vacías; usar cache, prefetch o skeleton.
- Datos móviles: imágenes cacheadas y requests paralelos cuando aplique.
- Accesibilidad: botones con intención clara, textos legibles y flujo compatible con VoiceOver/TalkBack.
- Listas: usar virtualización, keys estables y componentes memoizados en listados largos.
- Acciones sensibles: canjes, redenciones, pagos o descuentos requieren conexión real.
- Navegación: diseñar como app nativa, no como rutas web comprimidas.
- Errores: distinguir offline, 401, 403 funcional, contrato inválido y error de API.

## Estado actual

### Hecho

- Workspace mobile Expo cliente-only.
- Paquetes compartidos mínimos:
  - contratos;
  - API client;
  - auth-core;
  - query-core;
  - design-tokens.
- Firebase Auth mobile.
- `validate_cliente`.
- Guard cliente.
- Tabs cliente.
- UI foundation.
- React Query persistente con `expo-sqlite`.
- NetInfo + online manager.
- Prefetch post-auth de perfil y cupones cumpleaños.
- Perfil cliente lectura real.
- Cupones cumpleaños lectura real.
- Explorar comercios lectura real.
- Detalle comercio lectura real.

### En curso / siguiente

1. Credenciales/tarjetas.
2. Historial tarjeta.
3. Historial canjes.
4. Registro cliente mobile.

## Feature 5A — Perfil cliente

Objetivo: leer `GET /usuarios/ver_perfil`, mapear datos reales y mostrarlos con cache/offline.

Decisiones:

- Sólo lectura por ahora.
- Sin edición hasta validar flujo completo.
- Pull-to-refresh nativo.
- Mostrar cache offline si existe.
- `401` queda a cargo de auth/API; `403` no debe cerrar sesión automáticamente.

Aceptación:

- La pantalla no tiene URLs ni parsing manual.
- El mapper tolera nulls y strings vacíos.
- El perfil se puede refrescar manualmente.
- El usuario puede revalidar sesión y cerrar sesión.
- Tests de contrato y mapper pasan.

## Feature 5B — Cupones cumpleaños reales

Objetivo: conectar `GET /codigos_promocion/cumple`.

Consideraciones mobile:

- Cache corto, porque puede cambiar por fecha/uso.
- Empty state amable si no hay cupones.
- No permitir canje/redención offline.
- Si el cupón tiene imagen, usar `expo-image`.
- Preparar card reusable `CouponCard`.
- Backend puede devolver `cupones_cumpleanos: {}` cuando no hay fecha de nacimiento o no es el mes de cumpleaños; mobile normaliza eso a `[]`.
- La pantalla usa scroll simple porque cumpleaños debería ser una lista corta. Si el producto evoluciona a muchos cupones, migrar a `FlatList`.

Aceptación:

- La pantalla no tiene URLs ni parsing manual.
- El mapper tolera array y objeto vacío.
- Pull-to-refresh funciona.
- Offline con cache muestra aviso.
- Canje/redención queda fuera de alcance y bloqueado conceptualmente para offline.

## Feature 5C — Explorar comercios

Objetivo: listado inicial de comercios/rubros.

Consideraciones mobile:

- Lista virtualizada.
- Búsqueda con debounce.
- Filtros pensados para bottom sheet futuro.
- Cache agresivo para catálogo.
- Prefetch de detalle al tocar una card.
- Si hay 3+ requests dependientes, evaluar BFF mobile.

Implementado:

- `GET /sucursales` para comercios públicos activos/publicados/compliant.
- `GET /rubros` para filtros.
- `FlatList` con configuración inicial de performance.
- Búsqueda local con debounce.
- Filtro horizontal por rubro.
- Cache persistente vía React Query.
- `expo-image` para logos/fotos.
- Empty/error/offline states.

Pendiente para Feature 5D:

- Navegar al detalle real.
- Prefetch real de productos/promos antes de transición.
- Evaluar BFF si el detalle requiere demasiados roundtrips.

## Feature 5D — Detalle comercio

Objetivo: mostrar comercio, productos/promos visibles y relación cliente.

Consideraciones mobile:

- Evitar cascadas de requests bloqueantes.
- Cargar secciones en paralelo.
- Cache de imágenes.
- Estados por sección, no bloquear toda la pantalla si falla una subsección.

Implementado:

- Ruta `/(cliente)/comercios/[commerceId]` oculta de la tab bar.
- Navegación desde `CommerceCard` con ID estable `neg_id-suc_id`.
- Prefetch on press de productos y promociones.
- `GET /productos/negocio_sucursal/{neg_id}/{suc_id}`.
- `GET /codigos_promocion/{neg_id}/{suc_id}`.
- Header del comercio desde cache/listado.
- Secciones independientes de productos y promociones.
- Empty/error por sección.
- Pull-to-refresh del detalle.
- `expo-image` para productos/promos.

Pendiente:

- Acciones de canje/redención siguen fuera de alcance y requieren conexión real.
- Si productos/promos crecen mucho, migrar secciones a listas virtualizadas o tabs internas.
- Evaluar BFF mobile si una futura versión requiere más de productos/promos para pintar detalle completo.

## Feature 5E — Credenciales/tarjetas

Objetivo: listar tarjetas/credenciales del cliente.

Estado: implementado como lectura cliente-only.

Endpoints reales:

- `GET /tarjetas/1` para tarjetas activas del cliente.

Implementado:

- Contratos Zod en `packages/api-contracts/src/credentials.ts`.
- Cliente API `CredentialsApi.getActiveCredentials()`.
- Hook `useClienteCredentials()`.
- Mapper/view-model `mapClienteCredentials()`.
- Normalización de `tar_puntos_disponibles` como `number | string -> number`.
- Pantalla `mobile/app/(cliente)/credenciales.tsx`.
- Card reusable `CredentialCard`.
- Pull-to-refresh.
- Offline cache notice.
- Empty/error/loading states.
- Tests de mapper/normalización.

Consideraciones mobile:

- Datos transaccionales: stale corto.
- Pull-to-refresh visible.
- Empty state claro para primera tarjeta.
- Acciones de valor sólo online.

Pendiente:

- Crear credencial (`POST /tarjeta`) queda para una fase aparte con confirmación online.
- Historial de tarjeta implementado en Feature 5F.
- No se implementa canje/redención offline.

## Feature 5F — Historiales

Objetivo: historial de tarjeta y canjes.

Estado: implementado como lectura cliente-only.

Endpoints reales:

- `GET /historial_tarjeta/{id_tarjeta}` para movimientos de una credencial del cliente.
- `GET /historial_canjes` para canjes del cliente.

Implementado:

- Contratos Zod en `packages/api-contracts/src/history.ts`.
- Cliente API `HistoryApi`.
- Query key `mobileQueryKeys.cliente.redemptionHistory()`.
- Hooks `useClienteCardHistory()` y `useClienteRedemptionHistory()`.
- Prefetch liviano de historial al tocar credencial.
- Mapper/view-model `mapCardHistory()` y `mapRedemptionHistory()`.
- Normalización de puntos/saldos `number | string -> number`.
- Ruta `mobile/app/(cliente)/credenciales/[credentialId].tsx`.
- Ruta `mobile/app/(cliente)/historial-canjes.tsx`.
- Cards reutilizables de movimientos y canjes.
- Listas virtualizadas con `FlatList`.
- Pull-to-refresh.
- Offline cache notice.
- Empty/error/loading states.
- Tests de mapper/normalización.

Consideraciones mobile:

- Lista virtualizada y paginación si backend lo permite.
- Fechas y montos normalizados.
- Pull-to-refresh.
- No prefetch masivo si hay muchos registros.

Pendiente:

- El backend devuelve hasta 1000 registros sin paginación; si crece, pedir endpoint paginado antes de meter infinite scroll real.
- Acciones de canje/redención siguen fuera de alcance y deben requerir conexión real.

## Feature 5G — Registro cliente

Objetivo: registro mobile nativo.

Estado: implementado como flujo cliente-only.

Endpoints reales:

- Firebase Auth `createUserWithEmailAndPassword`.
- Firebase Auth `sendEmailVerification`.
- `POST /usuarios/cliente` para crear usuario/cliente en FastAPI.
- `GET /usuarios/validate_cliente` después del alta para habilitar tabs cliente.

Implementado:

- Contrato Zod `clienteRegisterRequestSchema`.
- Método `ClienteApi.registerCliente()`.
- Helpers Firebase para crear cuenta, enviar verificación y recargar usuario.
- Ruta `mobile/app/(auth)/register.tsx`.
- Link desde login hacia registro.
- Flujo en tres pasos:
  - datos de acceso;
  - perfil cliente;
  - verificación de email y finalización backend.
- Validación local con Zod:
  - email;
  - contraseña fuerte compatible con web;
  - confirmación;
  - nombre/apellido;
  - DNI;
  - celular;
  - fecha `AAAA-MM-DD`.
- Mapeo semántico de errores Firebase.
- Registro backend sólo después de `emailVerified`.
- `refreshSession()` después del alta para pasar por `validate_cliente`.
- Tests del builder/validación/mapeo.

Consideraciones mobile:

- Formularios por pasos cortos.
- Teclados correctos por campo.
- Validación local + errores backend.
- Persistir borrador no sensible si tiene sentido.
- Verificación de email con Firebase.

Decisiones/limitaciones:

- FastAPI exige `email_verified` en `current_user`, por eso no se llama `POST /usuarios/cliente` antes de verificar email.
- `usu_loc_id` queda en `9999` porque `/localidades` y `/provincias` también requieren token verificado; cuando haya lookup público o flujo post-verificación con selector, reemplazar el fallback por selección real.
- No se persisten passwords ni tokens en React Query/cache.
- Si backend falla después de verificar email, no se borra automáticamente el usuario Firebase en mobile; se permite reintentar para evitar pérdida de cuenta por errores transitorios.

## Feature 5H — Recuperación de contraseña y auth polish

Objetivo: cerrar fricciones del flujo auth mobile antes de avanzar con acciones de valor.

Estado: implementado.

Implementado:

- Ruta `mobile/app/(auth)/forgot-password.tsx`.
- Helper Firebase `sendFirebasePasswordReset()`.
- Link desde login hacia recuperación de contraseña.
- Login con mapper de errores Firebase semántico.
- `forbidden` reescrito como pantalla de recuperación guiada:
  - email no verificado;
  - cuenta sin perfil cliente;
  - cuenta de negocio;
  - sesión expirada;
  - error genérico reintentable.
- `validateClienteSession()` corta temprano si Firebase user no tiene `emailVerified`.
- Tests de mappers auth.

Decisiones:

- Recuperación de contraseña no revela si el email existe.
- `forbidden` no cierra sesión ante `403` funcional; ofrece revalidar, completar registro o volver a login según causa.
- La autorización final sigue siendo FastAPI; mobile sólo mejora navegación y recuperación.

Pendiente:

- Revisar persistencia nativa fina de Firebase Auth en Expo.
- Futuro deep link para volver desde email verification/password reset si se decide handleCodeInApp.

## Feature 5I — Editar perfil cliente y ubicación

Objetivo: permitir que el cliente edite datos básicos y reemplace la ubicación fallback del registro mobile.

Estado: implementado.

Endpoints reales:

- `PUT /usuarios/cliente`.
- `GET /provincias`.
- `GET /localidades`.

Implementado:

- Contratos Zod de provincias/localidades.
- Contratos Zod de update de perfil cliente.
- Método `ApiClient.put()`.
- Método `ClienteApi.updateProfile()`.
- Cliente `LookupsApi`.
- Hook `useProfileLookups()`.
- Hook `useUpdateClienteProfile()`.
- Form builder/validator `profileEditForm.ts`.
- Componente `ProfileEditCard`.
- Modo edición embebido en `mobile/app/(cliente)/perfil.tsx`.
- Filtro de localidades por provincia.
- Búsqueda local de localidad.
- Mutación sin retry automático.
- Invalidación/refetch de perfil después de guardar.
- Bloqueo de edición offline.
- Tests de validación/build/filtros.

Decisiones:

- Los lookups se cargan sólo con sesión cliente validada porque FastAPI exige token en `/provincias` y `/localidades`.
- La pantalla mantiene UI base funcional, no diseño final.
- La localidad fallback `9999` del registro puede ser reemplazada desde perfil.

Pendiente:

- Si el catálogo de localidades crece demasiado, reemplazar botones por selector/bottom sheet virtualizado.
- Si backend agrega `loc_id/pro_id` en `ver_perfil`, usar IDs directos en vez de matchear por `loc_nom`.

## Feature 5J — Crear credencial desde comercio

Objetivo: permitir que el cliente cree una credencial para una sucursal desde el detalle de comercio.

Estado: implementado.

Semántica producto:

- Para la API/backend se sigue llamando `tarjeta` o `credencial`.
- Para el usuario final se comunica como “adhesión al comercio” o “activar beneficios”.
- Una credencial activa equivale a estar adherido/activo en esa sucursal para acumular puntos y acceder a beneficios.

Endpoint real:

- `POST /tarjeta`.

Implementado:

- Contrato Zod `createClienteCredentialRequestSchema`.
- Contrato Zod `createClienteCredentialResponseSchema`.
- Método `CredentialsApi.createCredential()`.
- Hook `useCreateClienteCredential()`.
- Componente `CredentialEnrollmentCard`.
- CTA en `mobile/app/(cliente)/comercios/[commerceId].tsx` con copy “Sumarme a este comercio”.
- Detección de credencial activa usando `useClienteCredentials()`.
- Confirmación explícita antes de crear.
- `requireOnlineForSensitiveAction()` antes de mutar.
- Mutación con `retry: 0`.
- Invalida/refresca credenciales después de crear.
- Pull-to-refresh del detalle también refresca credenciales.
- Tests de contrato para evitar enviar IDs derivados como `usu_id`.

Decisiones:

- No se permite crear credenciales offline.
- No se encola la mutación.
- El frontend sólo envía `neg_id` y `suc_id`; FastAPI deriva el cliente desde el token.
- Si ya existe credencial activa para esa sucursal, se muestra “Ya estás adherido” en vez de CTA.

Pendiente:

- Si backend devuelve `409` específico para duplicado, mapear mensaje más amigable.
- Si el negocio tiene reglas de plan/compliance que bloquean alta, mostrar error semántico cuando backend lo exponga.

## Feature 5K — Cupones y canjes cliente

Objetivo: implementar los flujos de cupones/códigos que realmente pertenecen al rol cliente mobile, sin copiar endpoints de negocio.

Estado: 5K-A, 5K-B, 5K-C, 5K-D y 5K-E implementadas. Pendiente QR/scanner sólo si producto lo pide.

Regla central:

- En mobile cliente no se implementan endpoints de caja/negocio.
- “Canjear” no significa lo mismo en todos los endpoints:
  - cliente puede generar un cupón de producto usando puntos;
  - cliente puede mostrar ese cupón al comercio;
  - negocio/operativo confirma el canje de cupones cliente/promocionales;
  - cliente sí puede canjear un código público de puntos para sumar puntos.

Endpoints cliente reales:

- `GET /codigos_clientes/{estado}`: listar cupones generados por el cliente.
- `POST /codigos_clientes`: generar cupón cliente desde un producto, descontando puntos y stock.
- `POST /codigos_puntos/canjear`: sumar puntos mediante código público.
- `GET /historial_canjes`: historial de canjes del cliente, ya implementado en Feature 5F.
- `GET /historial_tarjeta/{id_tarjeta}`: movimientos de una credencial, ya implementado en Feature 5F.

Endpoints explícitamente fuera de mobile cliente:

- `GET /codigos_clientes/validar`: requiere negocio.
- `POST /codigos_clientes/canjear`: requiere negocio.
- `GET /codigos_promocion/validar`: requiere negocio.
- `POST /codigos_promocion/canjear`: requiere negocio.
- `GET /codigos_puntos/encargado/{estado}`: requiere negocio.

Contratos a crear:

- `ClienteCouponStatusId = 1 | 2` inicialmente, usando:
  - `1`: activo/disponible para presentar en el comercio;
  - `2`: canjeado/histórico.
- `GenerateClienteCouponRequest`:
  - `pro_id`;
  - `neg_id`;
  - `suc_id`.
- `GenerateClienteCouponResponse`:
  - `mensaje`;
  - `codigo_cupon`.
- `ClienteCouponListResponse`:
  - `cupones`;
  - `mensaje`.
- `RedeemPointsCodeRequest`:
  - `cod_pun_publico`.
- `RedeemPointsCodeResponse`:
  - `mensaje`;
  - `puntos_asignados`;
  - `sucursal`.

Hooks a crear:

- `useClienteCoupons(status)`.
- `useGenerateClienteCoupon()`.
- `useRedeemPointsCode()`.

Query keys:

- `mobileQueryKeys.cliente.coupons(status)`.
- `mobileQueryKeys.cliente.pointsCodeRedemption()`, sólo si se necesita estado local de resultado; no persistir como query de datos.

Invalidaciones:

- Al generar cupón cliente:
  - cupones cliente activos/canjeados;
  - credenciales;
  - historial de tarjeta si se conoce `tar_id`;
  - productos del comercio;
  - historial de canjes cliente por consistencia eventual, aunque el canje real lo confirma negocio.
- Al canjear código de puntos:
  - credenciales;
  - historial de tarjeta si se puede inferir;
  - historial de canjes cliente;
  - detalle del comercio si está en cache y el backend devuelve suficiente contexto en el futuro.

Consideraciones mobile:

- Ambas mutaciones son acciones sensibles: requieren conexión real.
- No se encolan offline.
- No tienen retry automático.
- Requieren confirmación explícita antes de descontar puntos o aplicar un código.
- Si falla por `400` de puntos insuficientes, stock o cupón duplicado, mostrar error de negocio sin cerrar sesión.
- Si falla por `401`, limpiar sesión desde la capa auth/API.
- Si falla por `403`, no cerrar sesión automáticamente; mostrar bloqueo funcional.
- El código público debe normalizarse a uppercase/trim antes de enviar.
- La pantalla inicial puede usar input manual; QR/scan queda para una fase posterior.

Decisiones de producto:

- “Generar cupón” no equivale a “producto entregado”.
- El cliente obtiene un código para presentar en el local.
- El comercio/operativo confirma el canje real desde sus endpoints.
- En UI evitar copy ambiguo tipo “canjeaste el producto” después de `POST /codigos_clientes`; usar “Cupón generado” o “Mostrá este código en el comercio”.

Hallazgos de web:

- Web cliente ya usa `POST /codigos_clientes` mediante `generarCodigoClienteAction`.
- Web encargado valida y confirma `codigos_clientes` y `codigos_promocion`.
- Existe una action web de `canjearCodigoPuntosAction` bajo encargado, pero la API actual protege `POST /codigos_puntos/canjear` con `require_cliente`. Mobile debe seguir la API actual, no esa ubicación legacy.

Plan de implementación recomendado:

1. 5K-A: contratos/API/hooks para `GET /codigos_clientes/{estado}` y `POST /codigos_clientes`, sin UI final. Implementado.
2. 5K-B: integrar generación de cupón desde producto en detalle comercio con confirmación online-only. Implementado.
3. 5K-C: pantalla/sección “Mis cupones” con activos/canjeados, código visible y copy de presentación en comercio. Implementado.
4. 5K-D: contrato/API/hook para `POST /codigos_puntos/canjear`. Implementado.
5. 5K-E: entrada manual de código de puntos, confirmación online-only e invalidaciones. Implementado.
6. 5K-F: QR/scanner sólo si producto lo pide y después de tener manual estable.

Aceptación:

- No se llama desde mobile cliente a endpoints `require_negocio`.
- No se envía `usu_id`, DNI ni datos derivados del usuario; FastAPI deriva desde token.
- `POST /codigos_clientes` envía sólo `pro_id`, `neg_id`, `suc_id`.
- `POST /codigos_puntos/canjear` envía sólo `cod_pun_publico`.
- Mutaciones online-only con `retry: 0`.
- Tests de contratos, mappers, hooks e invalidaciones.
- Copy mobile distingue “cupón generado” de “canje confirmado”.

Implementado en 5K-A:

- Contratos Zod:
  - `clienteCouponStatusIdSchema`;
  - `clienteCouponsResponseSchema`;
  - `generateClienteCouponRequestSchema`;
  - `generateClienteCouponResponseSchema`.
- `ClienteApi.getClienteCoupons(status)`.
- `ClienteApi.generateClienteCoupon(request)`.
- Query key `mobileQueryKeys.cliente.coupons(status)`.
- Hook `useClienteCoupons(status)`.
- Hook `useGenerateClienteCoupon()`.
- Mapper mobile `mapClienteCoupons()`.
- Mapper mobile `mapGeneratedClienteCoupon()`.
- Invalidación centralizada `invalidateGeneratedClienteCouponQueries()`.
- Tests de contratos, mappers, paths/métodos API e invalidaciones.

Implementado en 5K-B:

- `ProductCard` acepta contenido de acción como slot reusable.
- Componente `ProductCouponGenerationCard`.
- Helper puro `getProductCouponGenerationState()`.
- Integración en detalle de comercio/producto.
- Confirmación inline antes de generar cupón.
- Bloqueo si:
  - no hay conexión;
  - el cliente no está adherido al comercio;
  - el producto no tiene stock;
  - los puntos locales no alcanzan.
- `useGenerateClienteCoupon()` conectado con `POST /codigos_clientes`.
- Copy explícito: se genera un cupón/código para presentar en el comercio; no se comunica como producto ya entregado.
- Después de generar:
  - muestra código generado;
  - cierra confirmación;
  - refresca credenciales y detalle.
- Tests de reglas de disponibilidad para generación.

Implementado en 5K-C:

- Pantalla `/(cliente)/cupones` conectada a:
  - `GET /codigos_clientes/1`;
  - `GET /codigos_clientes/2`;
  - `GET /codigos_promocion/cumple`.
- Secciones:
  - cupones activos;
  - cupones canjeados;
  - cupones de cumpleaños.
- Card `ClienteCouponCard` para cupones generados por puntos.
- Pull-to-refresh único para las tres queries.
- Error/empty state segmentado por sección.
- Offline cache notice cuando hay datos persistidos.
- Copy explícito: el cupón activo es un código para presentar; el comercio confirma la entrega/redención.

Implementado en 5K-D:

- Contratos Zod:
  - `redeemPointsCodeRequestSchema`;
  - `redeemPointsCodeResponseSchema`.
- `ClienteApi.redeemPointsCode(request)`.
- Hook `useRedeemPointsCode()`.
- Helper `buildRedeemPointsCodeRequest()`:
  - trim;
  - uppercase;
  - contrato mínimo sólo con `cod_pun_publico`.
- Mapper `mapRedeemedPointsCode()`.
- Invalidación centralizada `invalidateRedeemedPointsCodeQueries()`:
  - credenciales;
  - historial de canjes cliente.
- Mutación online-only mediante `requireOnlineForSensitiveAction()`.
- `retry: 0`.
- Tests de contrato, mapper, request, path/body API e invalidaciones.

Implementado en 5K-E:

- Componente `PointsCodeRedemptionCard`.
- Entrada manual de código de puntos en `/(cliente)/cupones`.
- Validación local:
  - código requerido;
  - trim;
  - uppercase.
- Confirmación explícita antes de llamar a `POST /codigos_puntos/canjear`.
- Bloqueo offline con mensaje claro.
- Success state con puntos acreditados y sucursal.
- CTA post-success hacia `/(cliente)/credenciales`.
- Error state local para errores de negocio/API.
- Limpieza de mensajes al editar el input.
- Reutiliza `useRedeemPointsCode()`.
- Refresca cupones activos/canjeados como consistencia de pantalla; credenciales e historial se invalidan desde el hook.
- Tests de normalización y validación.

Mejoras post-5K aplicadas:

- Desde cupón generado en detalle comercio se puede navegar a `/(cliente)/cupones`.
- Desde puntos acreditados en Cupones se puede navegar a `/(cliente)/credenciales`.
- QR/deep link queda como feature futura separada, no como parte del flujo manual actual.

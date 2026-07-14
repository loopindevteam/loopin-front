# Plan mobile cliente-only para Loopin

## Objetivo

Crear una app mobile de Loopin empezando únicamente por el rol `cliente`, con una base profesional que permita mantener un hilo común entre web y app sin duplicar lógica de negocio.

La app mobile debe sentirse nativa, pero apoyarse en la misma fuente de verdad que el front web:

- contratos TypeScript/Zod;
- cliente API;
- manejo de errores;
- Firebase Auth;
- React Query;
- reglas de sesión y rol;
- normalizadores;
- tokens de diseño.

No se busca portar visualmente la web tal cual. Se busca construir una app mobile nativa en experiencia, compartiendo lógica headless y lenguaje de diseño.

## Decisión recomendada

Usar **React Native con Expo**.

Motivos:

- El equipo ya trabaja con React, TypeScript, Firebase y React Query.
- Expo acelera desarrollo, testing y builds Android/iOS.
- Permite usar deep links, cámara, SecureStore, haptics, push notifications y assets mobile sin arrancar con complejidad nativa innecesaria.
- Facilita crecer hacia una estructura monorepo compartida.
- Evita meter la app mobile dentro del runtime Next, que está pensado para web/server.

## Alcance inicial

### Incluido en fase cliente

- Login cliente.
- Registro cliente.
- Validación de sesión y rol cliente.
- Home cliente.
- Explorar comercios.
- Listado de comercios.
- Detalle de comercio.
- Productos visibles de un comercio.
- Promociones/cupones públicos o asignados al cliente.
- Cupones de cumpleaños usando contrato nuevo `cupones_cumpleanos`.
- Credenciales/tarjetas del cliente.
- Historial de tarjeta.
- Historial de canjes.
- Perfil cliente.
- Logout.
- Estados offline/de error/loading básicos.

### Excluido por ahora

- Encargado.
- Operativo.
- Admin.
- Panel `/res`.
- Billing Mercado Pago.
- Staff/equipo.
- Compliance negocio.
- Publicación/moderación.
- Dashboard negocio.
- Gestión de productos, ventas, cupones de encargado o configuración de comercio.

Estos dominios no se eliminan. Simplemente no forman parte de la navegación ni del bundle funcional inicial de mobile.

## Principio rector

La web y la app deben compartir lógica, no necesariamente componentes visuales.

```text
Web Next.js               Paquetes compartidos                App Expo
-----------               --------------------                --------
pages/layouts      --->   api contracts/types        <---     screens
server actions            api client                          native UI
server queries            query keys                          native nav
DOM components            auth helpers                        SecureStore
CSS/Tailwind              design tokens                       RN components
```

La app no debería depender de:

- Server Components.
- Server Actions.
- cookies httpOnly de Next.
- `next/image`.
- `next/link`.
- middleware/proxy de Next.
- APIs internas `/api/auth/session` de Next.
- componentes acoplados a DOM/CSS.

La app sí debería depender de:

- API FastAPI pública.
- Firebase Auth.
- contratos Zod compartidos.
- endpoint clients compartidos.
- query keys compartidas.
- normalización de errores compartida.
- tokens de diseño compartidos.

## Estructura propuesta

Evolucionar hacia una estructura de workspace:

```text
loopin/
  api/
  client/
    docs/
  mobile/
    app/
    src/
      components/
      features/
      navigation/
      theme/
      auth/
      queries/
  packages/
    api-contracts/
    api-client/
    auth-core/
    query-core/
    design-tokens/
    utils/
```

### `packages/api-contracts`

Contiene tipos y schemas Zod compartidos.

Ejemplos:

- `cliente`
- `sucursal`
- `producto`
- `tarjeta`
- `codigos`
- `canje`
- `location`
- `api errors`

No debe importar React, Next ni Expo.

### `packages/api-client`

Contiene:

- `ApiClient`;
- `ApiDomainError`;
- endpoints por dominio;
- normalizadores;
- helpers de token;
- parseo de responses.

Debe aceptar inyección de token/baseURL para web y mobile.

### `packages/auth-core`

Contiene lógica compartida no visual:

- roles;
- destino post-login;
- validación de rol;
- helpers para leer claims mínimos;
- errores de sesión.

No debe guardar cookies ni SecureStore directamente. Cada plataforma implementa persistencia.

### `packages/query-core`

Contiene:

- query keys;
- stale times;
- helpers de invalidación;
- convenciones de polling si aplica.

### `packages/design-tokens`

Contiene:

- colores;
- spacing;
- radius;
- typography;
- shadows;
- z-index;
- duración de animaciones;
- nombres semánticos.

No debe contener componentes web ni componentes React Native. Solo tokens.

## Mapa funcional cliente

| Feature mobile | Rutas web actuales | Dominio reusable | Notas |
| --- | --- | --- | --- |
| Auth/login | `/login`, `/auth` | auth-core, firebase | Mobile usa SecureStore, no cookie Next |
| Registro cliente | `/register`, `/register/step1`, `/register/step2` | register hooks/schemas | Revisar dependencias DOM antes de extraer |
| Home | `/home` | home queries, sucursales, rubros | Mobile debería tener feed compacto |
| Explorar | `/explorar` | filtros/listas | Adaptar filtros a bottom sheets |
| Comercios | `/comercios` | sucursal/commerce | Listado con búsqueda y categorías |
| Detalle comercio | `/comercios/[name]` | productos, promociones, tarjetas | Conviene migrar de name a id si backend lo permite |
| Cupones | `/cupones`, `/promociones` | codigos/cupones | Usar key `cupones_cumpleanos` |
| Credenciales | `/perfil/credenciales` | tarjetas | Cards nativas |
| Historial tarjeta | `/perfil/credenciales/[id]` | historial tarjeta | Vista transaccional mobile |
| Historial canjes | `/perfil/historial-canjes` | canjes | Lista cronológica |
| Perfil | `/perfil`, `/perfil/datos` | usuario/cliente | Edición gradual |

## Endpoints cliente candidatos

La app cliente debería consumir solo endpoints permitidos para `cliente`.

Lista inicial a confirmar contra la API actual:

- `POST /usuarios/login`
- `GET /usuarios/validate_cliente`
- `GET /usuarios/ver_perfil`
- `POST /usuarios/cliente`
- `PUT /usuarios/cliente`
- `GET /sucursales`
- `GET /rubros`
- `GET /localidades`
- `GET /provincias`
- `GET /productos`
- `GET /productos/sucursal/{...}` o equivalente actual usado por web
- `GET /cliente/sucursales`
- `GET /tarjetas/{estado}`
- `POST /tarjeta`
- `GET /historial_tarjeta/{id_tarjeta}`
- `GET /historial_canjes`
- `GET /codigos_clientes/{estado}`
- `POST /codigos_clientes`
- `POST /codigos_puntos/canjear`
- `GET /codigos_promocion/publicos`
- `GET /codigos_promocion/{neg_id}/{suc_id}`
- `GET /codigos_promocion/cumple`

Contrato especial ya detectado:

```ts
type BirthdayCouponsResponse = {
  cupones_cumpleanos: CuponCumpleanos[];
  mensaje: string;
};
```

El contrato viejo `cupones_cumpleaños` solo debería mantenerse como compatibilidad temporal en web/client si todavía puede existir algún ambiente viejo.

## Auth mobile

En web, la sesión se endurece con cookies httpOnly y validación server-side. En mobile no existen cookies httpOnly de Next, por lo que el patrón cambia.

Flujo recomendado:

1. Usuario inicia sesión con Firebase.
2. La app obtiene `firebase_id_token`.
3. La app llama `POST /usuarios/login`.
4. La app llama `GET /usuarios/validate_cliente`.
5. Si es cliente, permite entrar al shell cliente.
6. La app llama `GET /usuarios/ver_perfil` para hidratar perfil.
7. El token se guarda/renueva usando Firebase; metadata mínima puede guardarse en SecureStore.

Reglas:

- No confiar en un rol escrito por el cliente.
- Validar rol contra API al iniciar sesión y al restaurar sesión.
- En cada request mandar `Authorization: Bearer <firebase_id_token>`.
- En `401`, limpiar sesión mobile y volver a login.
- En `403`, mostrar bloqueo funcional. No hacer logout automático salvo que Firebase también esté inválido.
- Refrescar token antes de requests sensibles.
- Guardar datos sensibles con `expo-secure-store`.

## Navegación mobile

Usar Expo Router.

Estructura sugerida:

```text
mobile/app/
  _layout.tsx
  (auth)/
    login.tsx
    register.tsx
    verify-email.tsx
  (cliente)/
    _layout.tsx
    home.tsx
    explorar.tsx
    comercios/
      index.tsx
      [id].tsx
    cupones.tsx
    credenciales/
      index.tsx
      [id].tsx
    historial-canjes.tsx
    perfil.tsx
```

Tabs iniciales:

- Inicio
- Explorar
- Cupones
- Credenciales
- Perfil

Se puede evaluar si `Cupones` y `Credenciales` compiten por espacio; si la navegación queda cargada, `Cupones` puede vivir dentro de Inicio/Explorar y mantener cuatro tabs.

## Diseño compartido

No conviene intentar compartir componentes visuales complejos entre web y mobile al principio. Sí conviene compartir tokens y criterio.

### Tokens recomendados

```ts
colors: {
  background,
  surface,
  surfaceElevated,
  primary,
  primarySoft,
  text,
  textMuted,
  border,
  success,
  warning,
  danger,
}

spacing: {
  xs,
  sm,
  md,
  lg,
  xl,
  '2xl',
}

radius: {
  sm,
  md,
  lg,
  xl,
  pill,
}

typography: {
  title,
  subtitle,
  body,
  caption,
  button,
}
```

### Componentes mobile base

Crear una librería nativa en `mobile/src/components/ui`:

- `Screen`
- `Stack`
- `Text`
- `Button`
- `IconButton`
- `TextField`
- `Card`
- `Avatar`
- `Badge`
- `BottomSheet`
- `EmptyState`
- `ErrorState`
- `LoadingState`
- `Skeleton`
- `PullToRefresh`

Componentes de producto:

- `BusinessCard`
- `ProductCard`
- `CouponCard`
- `CredentialCard`
- `TransactionRow`
- `ProfileHeader`

Principio: primero componentes chicos y consistentes; después composición por feature.

### Foundation implementada en rama mobile

La base actual deja la UI mobile preparada sin cerrar diseño final:

- `Screen`: safe area, padding estándar y soporte scroll.
- `Stack` / `Inline`: composición de layout sin duplicar estilos.
- `AppText`: variantes tipográficas compartidas.
- `Button` / `TextField`: controles mínimos reutilizables.
- `Card` / `Badge` / `Divider`: superficies y señales visuales.
- `ScreenHeader`: encabezado reusable por pantalla.
- `LoadingState` / `ErrorState` / `EmptyState`: estados estándar.
- `FeaturePlaceholder`: shell de feature para tabs cliente sin acoplar datos reales.

Reglas para seguir:

- Las pantallas deben componer primitives; no repetir `View + StyleSheet` salvo necesidad específica.
- Los componentes de feature no deben conocer URLs ni headers.
- Las pantallas cliente consumen hooks (`mobile/src/hooks/cliente`) o componentes de feature.
- Primero se agrega contrato/query/hook; después se conecta UI.
- Mantener textos y estados vacíos cuidados desde el principio: mobile no tiene SSR que tape pantallas pobres.

## React Query en mobile

Usar `@tanstack/react-query` también en Expo.

Políticas sugeridas:

- Home/comercios: `staleTime` 2 a 5 minutos.
- Rubros/provincias/localidades: `staleTime` largo, 30 a 120 minutos.
- Perfil: 1 a 5 minutos.
- Tarjetas/credenciales: 30 a 60 segundos.
- Historial: 30 a 60 segundos.
- Cupones activos: 30 a 60 segundos.

Mobile debe tener:

- pull-to-refresh;
- retries controlados;
- errores semánticos;
- invalidación después de generar/canjear códigos;
- estados vacíos cuidados;
- persistencia opcional de query cache en fase posterior.

No implementar polling agresivo en cliente salvo necesidad concreta.

## Estrategia offline, cache y velocidad

Mobile no tiene SSR ni RSC para esconder latencia. La velocidad debe salir de cache persistente, prefetch, revalidación inteligente y reducción de roundtrips.

La regla central:

```text
Lectura de catálogo     -> cache agresivo + stale-while-revalidate
Lectura transaccional   -> cache corto + refetch al foco/reconexión
Escritura sensible      -> conexión obligatoria
Escritura no sensible   -> puede encolarse offline
```

### Stack recomendado

- `@tanstack/react-query`
- `@tanstack/react-query-persist-client`
- `@react-native-community/netinfo`
- `expo-image`
- Storage persistente rápido:
  - preferido: `react-native-mmkv`;
  - alternativa Expo-friendly: `expo-sqlite`.

Si el proyecto se mantiene estrictamente Expo managed y MMKV complica el setup, usar `expo-sqlite` al inicio. Si la prioridad máxima es performance y el setup nativo está bajo control, usar MMKV.

### React Query persistente

La app debe hidratar React Query desde storage local al abrir, mostrar lo último conocido y revalidar en background.

Objetivo:

- abrir rápido;
- reducir datos móviles;
- evitar pantallas vacías;
- sostener experiencia con mala conexión;
- mantener una sola fuente de verdad de cache remota.

Patrón:

```ts
persistQueryClient({
  queryClient,
  persister,
  maxAge: 1000 * 60 * 60 * 24,
});
```

Reglas:

- Persistir solo queries útiles para cliente.
- No persistir tokens dentro del cache de React Query.
- No persistir errores como estado principal.
- Versionar/bustear el cache si cambia un contrato importante.
- Hidratar cache antes de montar las tabs.

#### Foundation implementada

- Storage inicial: `expo-sqlite`, elegido por compatibilidad con Expo managed.
- Base de datos local: `loopin_mobile_query_cache.db`.
- Cache key: `react-query`.
- Cache buster: `loopin-mobile-cache-v1`.
- `maxAge`: 24 horas.
- Se persisten únicamente queries exitosas y permitidas:
  - `mobile/auth/profile`;
  - `mobile/cliente/*`;
  - `mobile/commerce/*`;
  - `mobile/lookups/*`.
- No se persisten mutations.
- No se persisten errores como estado principal.
- Si el payload serializado contiene señales de token (`authorization`, `bearer`, `firebase_id_token`), se evita persistir.
- Después de validar cliente se prefetchéan:
  - perfil;
  - cupones cumpleaños.
- Un 401 durante bootstrap limpia sesión; 403 o error de red no desloguean automáticamente.

### Stale times por dominio

Política inicial sugerida:

| Dominio | `staleTime` | Persistencia | Refetch |
| --- | ---: | --- | --- |
| Rubros/provincias/localidades | 30-120 min | Sí | Bajo demanda o al iniciar |
| Comercios/listado público | 10-30 min | Sí | Background |
| Detalle comercio | 5-15 min | Sí | Al entrar/foco |
| Productos públicos | 5-15 min | Sí | Al entrar/foco |
| Promociones públicas | 1-5 min | Sí | Al entrar/foco |
| Cupones de cumpleaños | 1-5 min | Sí | Al abrir sección |
| Perfil cliente | 1-5 min | Sí | Al iniciar/foco |
| Tarjetas/credenciales | 30-60 seg | Sí | Foco/reconexión |
| Historial tarjeta | 30-60 seg | Sí | Pull-to-refresh/foco |
| Historial canjes | 30-60 seg | Sí | Pull-to-refresh/foco |
| Canje/generación/redención | 0 | No como lectura confiable | Requiere conexión |

### NetInfo + onlineManager

Conectar NetInfo con React Query:

```ts
onlineManager.setEventListener((setOnline) => {
  return NetInfo.addEventListener((state) => {
    setOnline(Boolean(state.isConnected && state.isInternetReachable));
  });
});
```

Reglas UX:

- Si está offline y hay cache, mostrar cache con aviso discreto.
- Si está offline y no hay cache, mostrar empty/error state específico.
- No spamear requests cuando `onlineManager` está offline.
- Al reconectar, refetchear queries críticas de cliente.
- No bloquear navegación solo por estar offline si la pantalla tiene datos cacheados.

### Mutations offline

No todas las mutations pueden encolarse.

Permitidas para cola offline:

- favoritos;
- preferencias visuales;
- toggles locales;
- borradores no críticos;
- analíticas/eventos locales;
- edición de datos no sensible si se acepta resolver conflicto después.

No permitidas offline:

- canjes;
- redención de cupones;
- generación de códigos de canje;
- descuento de puntos;
- creación de tarjeta si impacta saldo/beneficios;
- pagos;
- cualquier acción antifraude o con valor económico.

Para acciones sensibles, la UI debe decir claramente:

```text
Necesitás conexión para realizar esta acción.
```

Helper implementado:

```ts
requireOnlineForSensitiveAction(status)
```

Si se usa cola de mutations, debe tener:

- idempotency key cuando el backend lo soporte;
- estado visual `pendiente`;
- retry controlado;
- cancelación local si todavía no salió;
- manejo de conflictos;
- tests de reconexión.

### Imágenes

Usar `expo-image` para imágenes remotas.

Reglas:

- cache en disco habilitada;
- placeholders/skeletons;
- tamaños remotos razonables;
- evitar bajar imágenes enormes para cards chicas;
- usar blurhash/thumbhash si el backend o asset pipeline lo permite;
- no usar `Image` puro de React Native para listados principales si `expo-image` está disponible.

Esto es especialmente importante para:

- comercios;
- productos;
- cupones;
- avatars/logos.

### Prefetch de arranque

El reemplazo mobile del objetivo de SSR es prefetch + cache hidratado.

Durante el splash:

1. hidratar React Query persistido;
2. restaurar sesión Firebase;
3. validar cliente si hay sesión;
4. prefetch mínimo:
   - perfil;
   - home/listado inicial;
   - rubros o categorías;
   - tarjetas activas si la home las muestra;
5. ocultar splash con timeout máximo.

No esperar todo indefinidamente. La app debe abrir rápido incluso si algunos datos siguen revalidando.

Regla práctica:

```text
Cache disponible -> mostrar ya + refetch background
Sin cache        -> splash corto + skeletons
Red lenta        -> no bloquear más de lo necesario
```

### Prefetch al navegar

Cuando el usuario toca una card de comercio:

- prefetch detalle de comercio;
- prefetch productos;
- prefetch promociones/cupones de esa sucursal;
- navegar mientras ocurre la transición.

Cuando el usuario entra a credenciales:

- prefetch tarjetas activas;
- al tocar una tarjeta, prefetch historial.

Esto reemplaza parte de la sensación de SSR: los datos llegan antes de que la pantalla termine de montar.

### BFF mobile

No crear BFF en el primer PR salvo necesidad clara. Primero medir.

Sí pedir/crear BFF si una pantalla mobile requiere varios requests secuenciales o muy pesados.

Ejemplo candidato:

```http
GET /mobile/cliente/comercios/{id}/detalle
```

Payload posible:

- comercio;
- sucursal;
- productos publicados;
- promociones activas;
- tarjeta/relación del cliente con esa sucursal;
- flags de disponibilidad.

Criterio:

- Si una pantalla crítica necesita 3 o más roundtrips dependientes, evaluar BFF.
- Si los datos pueden cargarse en paralelo sin bloquear UX, mantener endpoints actuales.
- FastAPI sigue siendo fuente de verdad. El BFF no debe inventar permisos.

## Reglas operativas para agentes y devs

Esta sección debe leerse antes de cualquier implementación mobile. Si un agente trabaja sobre la app, debe tratar estas reglas como marco de arquitectura.

También debe leerse `docs/MOBILE_SPECIALIZED_AGENTS.md`, que convierte estas reglas en gates de revisión por especialidad:

- Product mobile.
- API/contracts.
- Cache/offline.
- UX nativa.
- Performance.
- Accessibility.
- QA.

### Rigor de alcance

- Mobile inicia solo con rol `cliente`.
- No agregar encargado, operativo, admin ni billing en la app inicial.
- No crear pantallas visuales antes de tener contratos, endpoints y queries definidos.
- No duplicar lógica ya existente si puede extraerse a `packages`.
- No acoplar mobile a Next.

### Reutilización

Antes de crear código nuevo, revisar si existe equivalente en:

- `src/types/domain`;
- `src/api/endpoints`;
- `src/types/api`;
- `src/lib/react-query`;
- `src/lib/lists`;
- `src/lib/auth`;
- `src/hooks` headless;
- `src/lib/business` si es lógica pura adaptable.

Regla:

```text
Lógica pura        -> packages
Lógica web/Next    -> client
Lógica mobile/RN   -> mobile
Contratos/API      -> packages
UI nativa          -> mobile
```

### Segmentación

Separar por responsabilidad:

- contratos;
- transporte API;
- queries;
- hooks de caso de uso;
- mappers;
- componentes UI base;
- componentes de feature;
- screens;
- navegación.

Una screen no debe tener parsing manual de response, URLs hardcodeadas, reglas de rol complejas ni transformaciones grandes.

### Componentización

Componentes mobile base:

- chicos;
- composables;
- sin conocimiento de API;
- con props tipadas;
- accesibles;
- testeables;
- sin estilos duplicados.

Componentes de feature:

- pueden conocer copy y estados del dominio;
- no deben hacer fetch directo;
- reciben datos ya normalizados o usan hooks de feature.

Screens:

- componen layout;
- conectan hooks;
- resuelven loading/error/empty;
- delegan UI repetible a componentes.

### Testing mínimo obligatorio

Cada PR mobile debe incluir tests proporcionales al cambio.

Mínimos:

- schemas Zod para contratos nuevos o modificados;
- mappers/normalizadores;
- query keys si se agregan;
- hooks headless cuando tengan lógica;
- guards de auth/rol;
- reglas offline si se agregan;
- mutations sensibles con caso offline bloqueado;
- componentes críticos con estados loading/error/empty.

Para cache/offline:

- hidrata cache persistente;
- muestra cache offline;
- refetchea al reconectar;
- no permite canje offline;
- no duplica mutation al reconectar;
- respeta `staleTime` esperado.

### Performance

- Usar listas virtualizadas para listados largos.
- Evitar transforms pesadas en render; usar mappers memoizados o preprocesar en query.
- Evitar crear schemas Zod dentro de componentes.
- Evitar imágenes sin dimensiones.
- Evitar requests secuenciales si pueden ser paralelos.
- Prefetchear navegación crítica.
- Medir antes de introducir BFF, pero dejarlo como herramienta válida.

### Seguridad

- Nunca confiar rol desde storage local.
- Nunca guardar Firebase token dentro de React Query cache.
- Nunca permitir canjes/redenciones offline.
- Nunca mandar `neg_id`, `suc_id` o IDs derivados por backend cuando el endpoint no los pide.
- Siempre parsear respuestas críticas.
- Siempre mapear errores a mensajes seguros.

### Documentación

Si se agrega una convención mobile nueva, actualizar este documento.

Si se decide apartarse de estas reglas, documentar:

- por qué;
- alcance;
- riesgo;
- alternativa descartada;
- cómo se testea.

## Organización por features en mobile

```text
mobile/src/features/
  auth/
    screens/
    hooks/
    components/
  home/
  commerce/
  coupons/
  credentials/
  profile/
  history/
```

Cada feature puede tener:

```text
components/
hooks/
screens/
mappers/
copy.ts
types.ts
```

Regla: si algo puede vivir sin React Native, probablemente debería ir a `packages`.

## Qué extraer primero del client web

Orden recomendado:

1. Tipos de dominio cliente:
   - `usuario`
   - `sucursal`
   - `product`
   - `tarjeta`
   - `codigos`
   - `canje`
   - `location`

2. API core:
   - `ApiClient`
   - `ApiDomainError`
   - endpoint clients cliente
   - normalizadores

3. Query core:
   - query keys cliente
   - stale times
   - helpers de invalidación

4. Auth core:
   - roles
   - validación de rol
   - destino post-login

5. Design tokens:
   - colores
   - spacing
   - radius
   - typography

No extraer de entrada:

- componentes visuales grandes;
- páginas Next;
- server queries;
- server actions;
- layouts;
- lógica de encargado.

## Plan de implementación

### Fase 0 — Decisión y límites

- Confirmar que mobile arranca solo con `cliente`.
- Congelar la lista de endpoints cliente.
- Documentar qué queda explícitamente fuera.
- Definir si `mobile` será workspace dentro del repo actual.

Resultado: alcance cerrado y sin deriva hacia panel negocio.

### Fase 1 — Preparar workspace

- Agregar `mobile/` con Expo.
- Agregar `packages/` mínimos o preparar aliases si se decide extraer gradualmente.
- Configurar TypeScript compartido.
- Configurar ESLint/format si aplica.
- Configurar variables:
  - `EXPO_PUBLIC_API_BASE_URL`
  - Firebase config pública

Resultado: app Expo compila con pantalla placeholder.

### Fase 2 — Extraer lógica reusable mínima

- Mover contratos cliente a paquete compartido.
- Mover `ApiClient` y errores.
- Mover endpoint clients cliente.
- Mover query keys/stale times.
- Mantener compatibilidad con web.

Resultado: web sigue pasando build/tests y mobile puede consumir API sin duplicar contratos.

### Fase 3 — Auth cliente mobile

- Firebase login.
- Registro cliente.
- Verificación de email si corresponde.
- SecureStore.
- Guard cliente.
- Logout.
- Restauración de sesión.

Resultado: solo clientes pueden entrar a la app.

### Fase 4 — Shell cliente

- Tabs.
- Safe areas.
- Header mobile.
- Loading global.
- Error boundary.
- Toast/snackbar.

Resultado: navegación base lista.

### Fase 5 — Features principales

Orden sugerido:

1. Perfil.
2. Home.
3. Comercios.
4. Detalle comercio.
5. Credenciales/tarjetas.
6. Historial tarjeta.
7. Cupones/promociones.
8. Historial canjes.

Resultado: app cliente funcional de punta a punta.

### Fase 6 — Calidad mobile

- Pull to refresh por pantalla.
- Skeletons.
- Empty states.
- Offline/poor network states.
- Haptics suaves en acciones importantes.
- Deep links básicos.
- Performance de listas.
- Accesibilidad.

Resultado: experiencia mobile cuidada.

### Fase 7 — Testing y release

- Unit tests para packages.
- Tests de hooks/mappers.
- Smoke manual Android/iOS.
- E2E mobile con Maestro o Detox.
- Builds internos con Expo EAS.

Resultado: build distribuible para test interno.

## Riesgos y decisiones pendientes

### 1. Monorepo con workspace

El repo actual tiene `api` y `client`. Para mobile conviene pasar a workspace real con `mobile` y `packages`.

Riesgo: tocar configuración de dependencias puede mover bastante el árbol.

Mitigación: hacerlo en una fase separada y validar web antes/después.

### 2. Contratos todavía mezclados con web

Algunos tipos/hooks actuales pueden depender indirectamente de Next, DOM o componentes.

Mitigación: extraer de menor a mayor, empezando por schemas puros.

### 3. Auth distinta en web y mobile

Web usa cookies httpOnly/Next. Mobile usa Firebase token y SecureStore.

Mitigación: compartir reglas y validación, no persistencia.

### 4. Rutas por nombre de comercio

La web usa `/comercios/[name]`. En mobile conviene navegar por ID estable si el backend lo permite.

Mitigación: revisar endpoints actuales y mantener mapper `name/id` si hace falta.

### 5. Diseño

Copiar componentes web puede producir una app pesada y poco nativa.

Mitigación: compartir tokens, no componentes complejos.

## Criterios de aceptación

- La app mobile no expone rutas ni acciones de encargado/operativo/admin.
- El rol cliente se valida contra API, no desde storage local.
- Cada request autenticado manda Firebase ID token.
- `401` limpia sesión mobile.
- `403` no desloguea automáticamente.
- Los contratos compartidos validan responses críticas.
- El contrato `cupones_cumpleanos` está soportado.
- No hay duplicación manual de endpoints entre web y app.
- Web sigue compilando después de extraer packages.
- Mobile compila en Android/iOS.
- Las pantallas cliente tienen loading, error y empty state.
- La navegación mobile es nativa, no una copia de layouts web.

## Primer PR recomendado

No arrancar creando pantallas definitivas. El primer PR debería ser fundacional:

1. Crear `mobile/` con Expo.
2. Crear `packages/api-contracts` con 2 o 3 contratos cliente iniciales.
3. Crear `packages/api-client` con `ApiClient` mínimo.
4. Conectar Firebase Auth mobile.
5. Implementar pantalla login placeholder.
6. Validar `GET /usuarios/validate_cliente`.
7. Entrar a un shell cliente vacío.

Ese PR prueba la arquitectura sin mezclar todavía todo el producto visual.

## Resumen ejecutivo

La forma prolija de hacer app mobile para Loopin no es duplicar el front web, sino separar el producto en:

- lógica compartida;
- diseño compartido por tokens;
- experiencia visual específica por plataforma.

Para el primer alcance, la app debe ser estrictamente cliente-only. Eso reduce riesgo, permite salir antes a testing real en celular y deja una base preparada para sumar encargado/operativo más adelante sin reescribir la arquitectura.

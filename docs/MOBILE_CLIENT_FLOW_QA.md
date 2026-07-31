# QA flujo cliente mobile

Flujo auditado:

`login → explorar → adherirse → generar cupón → ver cupón → sumar puntos`

Alcance:

- Sólo rol `cliente`.
- Sólo app mobile Expo.
- No se modifica FastAPI.
- No se prueban endpoints de negocio/caja desde mobile cliente.

El estado global para beta, configuración nativa y publicación se marca únicamente en
`docs/MOBILE_ROAD_TO_PUBLISH.md`. Este documento conserva el detalle del smoke funcional.

## Estado general

El flujo está integrado de punta a punta a nivel funcional base.

Piezas cubiertas:

- Firebase Auth mobile.
- Validación `validate_cliente`.
- Guard cliente.
- Cache persistente React Query + SQLite.
- Offline awareness con NetInfo.
- Exploración de comercios.
- Detalle comercio.
- Adhesión/credencial.
- Generación de cupón con puntos.
- Pantalla de cupones activos/canjeados/cumpleaños.
- Entrada manual de código de puntos.

## Mapa de endpoints por paso


| Paso                | Endpoint/API                                        | Rol esperado      | Mutación sensible | Offline               |
| ------------------- | --------------------------------------------------- | ----------------- | ----------------- | --------------------- |
| Login Firebase      | Firebase Auth                                       | cliente potencial | sí                | requiere conexión     |
| Validar cliente     | `GET /usuarios/validate_cliente`                    | cliente           | no                | requiere token válido |
| Perfil bootstrap    | `GET /usuarios/ver_perfil`                          | cliente           | no                | cacheable             |
| Explorar            | `GET /sucursales`                                   | cliente           | no                | cacheable             |
| Rubros              | `GET /rubros`                                       | cliente           | no                | cacheable             |
| Detalle productos   | `GET /productos/negocio_sucursal/{neg_id}/{suc_id}` | cliente           | no                | cacheable             |
| Detalle promociones | `GET /codigos_promocion/{neg_id}/{suc_id}`          | cliente           | no                | cacheable             |
| Adherirse           | `POST /tarjeta`                                     | cliente           | sí                | bloqueado offline     |
| Generar cupón       | `POST /codigos_clientes`                            | cliente           | sí                | bloqueado offline     |
| Ver activos         | `GET /codigos_clientes/1`                           | cliente           | no                | cacheable             |
| Ver canjeados       | `GET /codigos_clientes/2`                           | cliente           | no                | cacheable             |
| Cumpleaños          | `GET /codigos_promocion/cumple`                     | cliente           | no                | cacheable             |
| Sumar puntos        | `POST /codigos_puntos/canjear`                      | cliente           | sí                | bloqueado offline     |


## Checklist manual obligatorio

### 1. Login y sesión

- Abrir app sin sesión.
- Ver login.
- Ingresar credenciales cliente válidas.
- Validar que entra a tabs cliente.
- Cerrar y abrir app.
- Confirmar restauración de sesión.
- Simular token inválido/expirado.
- Confirmar limpieza de sesión ante `401`.
- Confirmar que `403` funcional no borra sesión automáticamente.

Resultado esperado:

- El cliente no ve rutas auth una vez validado.
- La app no confía en rol enviado desde UI.
- React Query se limpia en logout/401.

### 2. Explorar comercios

- Entrar a Explorar.
- Confirmar carga de comercios.
- Buscar por nombre/dirección/rubro.
- Filtrar por rubro.
- Pull-to-refresh.
- Tocar comercio y navegar a detalle.
- Confirmar prefetch perceptible: detalle no debería sentirse vacío si hay cache.

Resultado esperado:

- Lista virtualizada.
- Empty states claros.
- Offline con cache muestra aviso y datos viejos.
- Offline sin cache muestra error recuperable.

### 3. Adhesión al comercio

- Entrar a un comercio sin credencial activa.
- Ver CTA “Sumarme a este comercio”.
- Tocar CTA.
- Ver confirmación explícita.
- Cancelar y confirmar que no muta.
- Confirmar adhesión online.
- Ver estado “Ya estás adherido”.
- Confirmar que credenciales se invalidan/refrescan.
- Repetir offline.

Resultado esperado:

- `POST /tarjeta` envía sólo `neg_id` y `suc_id`.
- No se manda `usu_id`.
- Offline bloquea antes de mutar.
- No hay retry automático.

### 4. Generar cupón desde producto

- Con credencial activa y puntos suficientes, ver CTA “Generar cupón”.
- Tocar CTA.
- Ver confirmación explícita con puntos requeridos.
- Cancelar y confirmar que no muta.
- Confirmar generación online.
- Ver código generado.
- Confirmar copy: “mostrá este código”, no “producto entregado”.
- Confirmar que credenciales y detalle se refrescan.
- Ir a Cupones y ver el cupón en activos.
- Probar producto sin stock.
- Probar sin puntos suficientes.
- Probar sin estar adherido.
- Probar offline.

Resultado esperado:

- `POST /codigos_clientes` envía sólo `pro_id`, `neg_id`, `suc_id`.
- No se comunica como canje final.
- Backend sigue siendo autoridad ante stock/puntos.
- Offline bloquea antes de mutar.
- No hay retry automático.

### 5. Ver cupones

- Entrar a Cupones.
- Ver sección “Cupones activos”.
- Ver sección “Cupones canjeados”.
- Ver sección “Cupones de cumpleaños”.
- Pull-to-refresh.
- Forzar error en una sección y confirmar que no rompe las otras.
- Abrir offline con cache.

Resultado esperado:

- `GET /codigos_clientes/1` carga activos.
- `GET /codigos_clientes/2` carga canjeados.
- `GET /codigos_promocion/cumple` carga cumpleaños.
- Empty/error states son segmentados.

### 6. Sumar puntos con código

- Entrar a Cupones.
- Ingresar código vacío y tocar Continuar.
- Ver validación local.
- Ingresar código en minúsculas y con espacios.
- Confirmar que se muestra normalizado.
- Cancelar confirmación y confirmar que no muta.
- Confirmar código válido online.
- Ver mensaje de puntos acreditados y sucursal.
- Confirmar que credenciales e historial se invalidan.
- Probar código ya usado.
- Probar código inválido/agotado.
- Probar offline.

Resultado esperado:

- `POST /codigos_puntos/canjear` envía sólo `cod_pun_publico`.
- Código se normaliza `trim + uppercase`.
- Offline bloquea antes de mutar.
- No hay retry automático.

## Reglas de cache/invalidation auditadas

### Lecturas persistibles

- Perfil cliente.
- Comercios.
- Rubros.
- Productos/promos públicas.
- Credenciales.
- Cupones cliente.
- Cupones cumpleaños.
- Historiales.

### Mutaciones no persistibles

- Adhesión.
- Generación de cupón.
- Canje/suma de puntos.

`shouldDehydrateMutation` está en `false`, por lo tanto no se persisten mutaciones sensibles.

### Invalidaciones esperadas

Adhesión:

- `mobileQueryKeys.cliente.credentials()`.

Generar cupón:

- `mobileQueryKeys.cliente.coupons(1)`.
- `mobileQueryKeys.cliente.coupons(2)`.
- `mobileQueryKeys.cliente.credentials()`.
- `mobileQueryKeys.cliente.redemptionHistory()`.
- `mobileQueryKeys.commerce.products("{neg_id}:{suc_id}")`.

Sumar puntos:

- `mobileQueryKeys.cliente.credentials()`.
- `mobileQueryKeys.cliente.redemptionHistory()`.

## Deuda detectada

### P0 / bloqueante

Ninguna detectada en revisión estática.

### P1 / antes de release real

- Ejecutar smoke en dispositivo/emulador con API test real.
- Confirmar estados reales de `GET /codigos_clientes/{estado}` con backend:
  - `1 = activo`;
  - `2 = canjeado`.
- Confirmar que `POST /codigos_puntos/canjear` devuelve siempre:
  - `mensaje`;
  - `puntos_asignados`;
  - `sucursal`.
- Revisar textos con acentos en todo el árbol mobile; algunos archivos heredados tuvieron mojibake durante ediciones anteriores.

### P2 / mejora profesional

- Agregar tests de componentes con React Native Testing Library cuando se instale setup de testing UI.
- Si productos/promos crecen, migrar secciones del detalle a listas virtualizadas/tabs internas.
- Si historial/cupones crecen, pedir paginación backend antes de infinite scroll real.
- Deep Link/QR scanner queda como feature futura, no como mejora inmediata del flujo actual.
- Mostrar navegación directa desde success de “cupón generado” hacia pantalla Cupones. Implementado.
- Mostrar navegación directa desde success de “sumar puntos” hacia Credenciales. Implementado.

### Criterio para virtualizar detalle comercio

No migrar ahora por anticipación. Migrar productos/promos a tabs internas o listas virtualizadas cuando pase alguna de estas condiciones:

- una sucursal promedio tenga más de 20 productos visibles;
- una sucursal promedio tenga más de 10 promociones visibles;
- se detecte jank al scrollear en Android de gama media;
- el tiempo de render inicial del detalle empieza a sentirse pesado.

Implementación futura sugerida:

- tab interna `Productos`;
- tab interna `Promociones`;
- `FlatList` por sección;
- mantener prefetch actual;
- conservar empty/error state por sección.

### Criterio para React Native Testing Library

No instalar todavía si el objetivo inmediato es smoke manual. Instalar cuando el flujo corra en emulador/API test y queramos asegurar UI con tests.

Primeros tests recomendados:

- `ProductCouponGenerationCard`:
  - muestra CTA cuando puede generar;
  - muestra bloqueo offline;
  - muestra botón “Ver en mis cupones” cuando hay código generado.
- `PointsCodeRedemptionCard`:
  - valida input vacío;
  - muestra confirmación;
  - muestra botón “Ver mis credenciales” al success.
- Pantalla `Cupones`:
  - renderiza activos/canjeados/cumpleaños;
  - muestra offline notice con cache.

## Veredicto

El flujo está listo para smoke manual contra API test.

No conviene iniciar otra feature grande antes de ejecutar al menos:

1. login real;
2. explorar real;
3. adherirse real;
4. generar cupón real;
5. ver cupón activo real;
6. sumar puntos con código real.

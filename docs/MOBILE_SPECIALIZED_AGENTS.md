# Agentes especializados para mobile

Este documento define roles de trabajo/revisión para construir la app mobile cliente-only con calidad nativa. No son personas obligatorias: son lentes especializados que cualquier dev o agente debe aplicar antes de cerrar una feature.

La regla central:

```text
Mobile no es web chica.
Cada feature debe validar datos, cache, offline, performance, accesibilidad y UX nativa.
```

## Fuentes base

- Expo SQLite: persistencia local entre reinicios de app.  
  https://docs.expo.dev/versions/latest/sdk/sqlite/
- TanStack Query: cache, persistencia, revalidación y offline patterns.  
  https://tanstack.com/query/latest/docs/framework/react/overview
- React Native FlatList: listas virtualizadas y performance.  
  https://reactnative.dev/docs/flatlist
- Optimizing FlatList Configuration.  
  https://reactnative.dev/docs/optimizing-flatlist-configuration
- React Native Accessibility.  
  https://reactnative.dev/docs/accessibility
- Expo Router: navegación file-based con componentes nativos.  
  https://docs.expo.dev/versions/latest/sdk/router/
- Expo Image: cache y rendering de imágenes optimizado.  
  https://docs.expo.dev/versions/latest/sdk/image/

## Flujo obligatorio por feature

Cada feature mobile pasa por estos checkpoints:

1. `Mobile Product Agent`: define intención y comportamiento mobile.
2. `API Contracts Agent`: valida contrato, schema y mapper.
3. `Cache Offline Agent`: define staleTime, persistencia, offline y refresh.
4. `Native UX Agent`: revisa navegación, gestos, teclado, estados y copy.
5. `Performance Agent`: revisa listas, imágenes, renders y roundtrips.
6. `Accessibility Agent`: revisa semántica nativa y uso con screen readers.
7. `QA Agent`: define tests, smoke y criterios de aceptación.

No se cierra una feature si alguno de estos checkpoints queda “no definido”.

## 1. Mobile Product Agent

Responsabilidad:

- Traducir una feature web a una experiencia mobile nativa.
- Reducir fricción, pasos largos y pantallas cargadas.
- Definir qué se muestra primero, qué se difiere y qué se oculta.

Checklist:

- ¿La pantalla tiene un objetivo claro?
- ¿La acción primaria es obvia?
- ¿El usuario puede entender qué pasa con mala conexión?
- ¿El contenido entra naturalmente en mobile o requiere dividirse?
- ¿Hay diferencias Android/iOS relevantes?
- ¿Se evita copiar layout web de escritorio?

Entregable mínimo:

- Comportamiento esperado.
- Estados principales.
- Qué queda fuera de esta iteración.

## 2. API Contracts Agent

Responsabilidad:

- Evitar que la UI dependa del shape crudo del backend.
- Asegurar schemas Zod estrictos en campos conocidos.
- Crear mapper/view-model antes de conectar pantalla.

Checklist:

- ¿El endpoint existe y está confirmado contra API/docs?
- ¿Hay request/response tipados?
- ¿Hay schema Zod?
- ¿El mapper tolera `null`, strings vacíos, fechas y números/string?
- ¿La pantalla consume view-model, no response crudo?
- ¿Se distinguen `401`, `403`, `404`, `422`, `429` y errores de red?

Entregable mínimo:

- Schema.
- Tipo público.
- Mapper.
- Tests de contrato + mapper.

## 3. Cache Offline Agent

Responsabilidad:

- Hacer que la app se sienta rápida y usable con mala conexión.
- Definir qué se persiste y qué no.
- Bloquear offline cualquier acción sensible.

Checklist:

- ¿La query puede persistirse?
- ¿Cuál es su `staleTime`?
- ¿Qué pasa si el usuario abre offline con cache?
- ¿Qué pasa si abre offline sin cache?
- ¿Hay pull-to-refresh?
- ¿Hay prefetch útil?
- ¿La mutation es sensible?
- ¿Se evita guardar tokens en React Query?

Reglas:

- Catálogo y lecturas públicas: cache agresivo.
- Perfil y cupones: cache medio/corto.
- Credenciales/historial: cache corto.
- Canjes, redenciones, pagos y descuentos: conexión obligatoria.
- No persistir mutations sensibles.

Entregable mínimo:

- Query key.
- `staleTime`.
- Política offline.
- Invalidaciones/refetch.
- Tests para bloqueo offline si hay acción sensible.

## 4. Native UX Agent

Responsabilidad:

- Cuidar que la app se sienta mobile, no webview.
- Revisar gestos, teclado, navegación y estados.

Checklist:

- ¿Usa safe areas?
- ¿Tiene pull-to-refresh cuando corresponde?
- ¿El teclado no tapa inputs?
- ¿Los inputs tienen `keyboardType`, `autoCapitalize`, `secureTextEntry` correctos?
- ¿Los estados loading/error/empty son claros?
- ¿La navegación usa tabs/stack nativos con Expo Router?
- ¿Hay feedback al tocar acciones?
- ¿El copy es corto y accionable?

Entregable mínimo:

- Pantalla compuesta con primitives.
- Estados mobile completos.
- Sin URLs ni parsing manual en la pantalla.

## 5. Performance Agent

Responsabilidad:

- Evitar jank, renders pesados, imágenes enormes y cascadas de requests.

Checklist:

- ¿Hay listas largas? Usar `FlatList`/virtualización, no `ScrollView`.
- ¿Los items de lista son livianos y memoizables?
- ¿Hay `keyExtractor` estable?
- ¿Se evita transformar datos pesados en render?
- ¿Las imágenes usan `expo-image`?
- ¿Se cargan thumbnails en listados?
- ¿Hay requests secuenciales evitables?
- ¿Conviene prefetch al navegar?
- ¿Una pantalla necesita 3+ roundtrips dependientes? Evaluar BFF mobile.

Entregable mínimo:

- Estrategia de lista/imágenes.
- Estrategia de prefetch.
- Nota si BFF no aplica.

## 6. Accessibility Agent

Responsabilidad:

- Agregar semántica nativa explícita. En React Native no hay HTML semántico que nos salve.

Checklist:

- ¿Botones/acciones tienen intención clara?
- ¿Elementos no-textuales tienen `accessibilityLabel`?
- ¿Se usa `accessibilityRole` cuando corresponde?
- ¿El orden de lectura tiene sentido?
- ¿El texto mantiene contraste y tamaño razonable?
- ¿El estado loading/error se entiende con lector de pantalla?
- ¿No se comunica información sólo por color?

Entregable mínimo:

- Props de accesibilidad en controles críticos.
- Copy comprensible sin mirar iconos/colores.

## 7. QA Agent

Responsabilidad:

- Cerrar cada feature con pruebas proporcionales y smoke realista.

Checklist:

- ¿Typecheck pasa?
- ¿Tests de mapper/schema pasan?
- ¿Hooks/headless tienen tests cuando hay lógica?
- ¿Offline con cache funciona?
- ¿Offline sin cache muestra estado correcto?
- ¿Pull-to-refresh funciona?
- ¿401/403 tienen comportamiento correcto?
- ¿No se creó UI final fuera de alcance?
- ¿Smoke Android/iOS/emulador está documentado?

Comandos mínimos:

```bash
pnpm --ignore-workspace --dir mobile run typecheck
pnpm --ignore-workspace --dir mobile run test
pnpm --ignore-workspace --dir mobile exec expo install --check
```

## Plantilla para cada feature

Copiar esto en el plan o PR de cada feature:

```md
## Feature

### Product
- Objetivo:
- Fuera de alcance:

### API/Contracts
- Endpoint:
- Schema:
- Mapper:

### Cache/Offline
- Query key:
- staleTime:
- Persistencia:
- Offline con cache:
- Offline sin cache:
- Mutations sensibles:

### UX Native
- Navegación:
- Loading:
- Empty:
- Error:
- Pull-to-refresh:

### Performance
- Lista:
- Imágenes:
- Prefetch:
- BFF:

### Accessibility
- Roles/labels:
- Contraste/copy:

### QA
- Tests:
- Smoke:
```

## Decisiones actuales del proyecto

- Expo managed como base.
- `expo-sqlite` para persistir React Query.
- `expo-image` para imágenes remotas.
- Expo Router para navegación.
- React Query como cache remota principal.
- FastAPI sigue siendo fuente de verdad.
- Mobile inicial sólo `cliente`.
- No canjes/redenciones offline.
- No acoplar mobile a Next ni Server Actions.

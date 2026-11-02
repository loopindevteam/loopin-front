# Co-Review Guidelines

Lineamientos para analizar observaciones que el usuario traiga desde un co-review externo. Un co-review puede detectar problemas reales, pero también puede sacar conclusiones incorrectas si no tiene todo el contexto del repo. Mismas reglas que `../Loopin/co-review.md` (backend), adaptadas al front.

## Regla base

- **Solo análisis / auditoría. NO implementar nada.** El usuario lee el reporte y decide qué aplicar.
- **No asumir: verificar contra el código real** antes de dictaminar. Una observación puede describir mal el código.
- **Justificar el veredicto SIEMPRE**, sea válida o inválida, con evidencia.
- **Sin adulación ni complacencia**: si la observación está equivocada, decirlo con la prueba; si está bien, reconocerlo. El objetivo es la verdad técnica, no validar al reviewer.

## Objetivo

Por cada observación recibida, el agente debe:

- Entender exactamente qué afirma la observación.
- Buscar evidencia en el repo antes de aceptar o rechazar.
- Decidir si es válida, inválida, parcial o si necesita más contexto.
- Justificar siempre la conclusión.
- Si es válida o parcialmente válida, evaluar esfuerzo, complejidad, riesgo, valor y si conviene implementarla ahora o diferirla.
- Aplicar KISS: preferir el cambio mínimo que resuelve el problema real.

## Protocolo De Análisis

1. Leer la observación completa.
2. Identificar el tipo de reclamo:
   - bug funcional
   - contrato con el backend (schemas zod, payloads, códigos de error)
   - estado de servidor / cache de react-query (query keys, invalidación, `setQueryData`)
   - estado de cliente (stores)
   - auth/roles/rutas protegidas
   - UX/copy (voz, mensajes que contradicen lo que hace el backend)
   - accesibilidad
   - design system (tokens, componentes `lp-*`)
   - rendimiento
   - tests
   - estilo/legibilidad
   - documentación
   - arquitectura/refactor
3. Ubicar evidencia concreta:
   - páginas y layouts en `src/app/*` (grupos `(admin)`, `(encargado)`, `(user)`, `(login)`)
   - server actions en `src/actions/*`
   - llamadas al backend en `src/api/endpoints/*` y `src/api/client.ts`
   - schemas zod y tipos de dominio en `src/types/domain/*`
   - hooks de datos en `src/hooks/*` y query keys en `src/lib/react-query`
   - lógica pura en `src/lib/*` (por ejemplo, `src/lib/business/plan/*` para planes y billing)
   - stores en `src/stores/*`
   - componentes en `src/components/*`
   - auth y redirecciones en `src/auth`, `src/proxy.ts` y `src/lib/auth`
   - design system en `design-system/` y `src/app/styles/*.generated.css`
   - reglas en `AGENTS.md`
   - comportamiento del backend en `../Loopin` (`doc/billing_reference.md`,
     `doc/architecture.md`, `src/app/modules/*`): cuando la observación depende de qué
     hace el backend, verificarlo ahí y no inferirlo desde el front.
4. Comparar la observación contra el comportamiento real.
5. Emitir veredicto.
6. Para observaciones válidas o parciales, recomendar acción.

## Justificación Obligatoria

Toda observación debe incluir justificación, incluso si es inválida.

La justificación debe explicar:

- Qué evidencia se revisó.
- Qué comportamiento real tiene el sistema.
- Por qué la observación aplica o no aplica.
- Qué riesgo existe si se ignora.
- Qué riesgo existe si se implementa tal como vino propuesta.

Ejemplo de observación inválida:

```text
Veredicto: Inválida
Justificación: La observación dice que el front debería bloquear crear productos por encima del límite del plan. El enforcement ya está en el backend (validación transaccional en billing/limits.py); el front solo anticipa el estado para UX. Duplicar la regla en el front no agrega seguridad y obliga a mantener dos copias.
```

## Qué reportar por cada observación

1. **Veredicto**: ✅ Válida · ❌ Inválida · 🟡 Válida parcial (con matiz).
2. **Justificación** con evidencia.
3. **Impacto**: qué rompe / qué riesgo real tiene (o por qué es inocuo).
4. **Complejidad / esfuerzo**: trivial · bajo · medio · alto (+ qué archivos toca).
5. **¿Vale la pena?**: recomendación (resolver ya / diferir / descartar) y por qué.
   Distinguir **bug de correctitud** vs **nit de estilo/consistencia** vs **mejora opcional**.
   Responder las preguntas de la sección siguiente.

## Preguntas Por Observación

1. **¿Vale la pena resolverlo o es algo improbable de que ocurra?**
   - Decir qué tiene que pasar para que ocurra (doble click, dos pestañas, cache de
     react-query desfasado, respuesta lenta o error del backend, acción deliberada del
     usuario) y qué tan seguido puede darse eso en uso real.
   - Cruzarlo con el impacto si ocurre: plata (un mensaje que anuncia un cobro distinto al
     real), acceso, datos inconsistentes, o solo UX.
   - Improbable pero con impacto en plata o acceso, silencioso (nadie se entera) o
     explotable a propósito: resolver. Improbable y con impacto bajo o que se corrige
     solo (refetch, invalidación, recarga): diferir o descartar, diciendo por qué.

## KISS En La Recomendación

Cuando una observación sea válida, no convertirla automáticamente en refactor grande.

Preferir:

- Cambios locales y pequeños.
- Helpers y hooks existentes.
- Tests jest enfocados al comportamiento afectado.
- Mantener contratos actuales con el backend si se puede.
- Documentar excepciones reales antes que "normalizar" rompiendo flujos.

Evitar:

- Crear capas nuevas sin necesidad.
- Cambiar todos los componentes por simetría si solo uno falla.
- Reescribir módulos completos por una observación puntual.
- Agregar dependencias para problemas que el stack actual resuelve.
- Mezclar mejoras cosméticas con fixes funcionales.

## Checklist Antes De Aceptar Una Observación

- Revisé la fuente de verdad del comportamiento (en reglas de negocio, el backend).
- Verifiqué si hay una excepción documentada.
- Confirmé que el componente, hook o ruta se usa de verdad y no es código muerto.
- Revisé si la propuesta rompe el contrato con el backend, los schemas zod `.strict()`,
  mobile (`mobile/`, `packages/`) o los tests.
- Identifiqué el cambio mínimo viable.
- Definí si hace falta test.
- Definí si corresponde actualizar documentación.

## Señales De Falso Positivo

Tratar con cuidado observaciones que:

- Piden validar en el front una regla de negocio (límites de plan, cambio de plan,
  acceso por suscripción) como si fuera el enforcement. El backend decide; el front
  anticipa para UX. Sí es válido marcar un front que **contradice** lo que el backend
  hace (copy, flujo o estado que muestra otra cosa).
- Proponen quitar `.strict()` de un schema zod. Es intencional: un campo nuevo del
  backend se agrega como `.nullable().optional()` antes del deploy del backend.
- Proponen importar `design-system/` desde la app o editar `src/app/styles/*.generated.css`
  a mano. La carpeta es referencia y los `.generated.css` se generan desde
  `loopin-design-system`.
- Asumen que `pnpm lint` o knip cubren `mobile/` o `packages/`: solo revisan `src`.
- Mezclan reglas de mobile con web o al revés: mobile tiene su propio marco en
  `docs/MOBILE_CLIENT_APP_PLAN.md`.
- Proponen reemplazar `ConfirmDialog` u otros componentes fuente de verdad listados en
  `AGENTS.md` por abstracciones nuevas sin beneficio claro.

## Salida Esperada

El resultado del análisis debe ayudar al usuario a decidir. No basta con decir "sí" o "no": hay que explicar la razón, el impacto y la acción recomendada con el menor cambio razonable.

# Flujo de REVIEW

Revisión de los cambios no commiteados entre dos roles:

- **Implementador:** la sesión donde el usuario corre `/flujo-review`, normalmente la que
  hizo los cambios. Analiza, acuerda y aplica los fixes.
- **Reviewer:** un subagente que lanza el implementador. Corre `/code-review`, discute las
  observaciones y verifica los fixes. No edita archivos.

Sirve tanto con un solo repo clonado como con el workspace completo: `Loopin/`
(backend) y `loopin-front/` (front), uno al lado del otro.

Dos palabras con sentido fijo en este archivo:

- **Ronda:** un `/code-review` con su análisis, acuerdo, fixes y verificación. Termina
  cuando el reviewer dice "Ronda cerrada".
- **Vuelta:** un mensaje y su respuesta dentro de una ronda.

> Este archivo existe idéntico en la raíz del workspace, en `Loopin/REVIEW.md` y en
> `loopin-front/REVIEW.md`. Si cambiás uno, cambiá los tres.

---

## 1. Cómo se usa

### 1.1 Comando

El usuario corre el comando en la sesión del implementador y no abre nada más.

| Comando | Qué hace |
| --- | --- |
| `/flujo-review` | Rondas 1 y 2 con `/code-review high` |
| `/flujo-review <nivel>` | Lo mismo con `low`, `medium`, `high`, `xhigh` o `max` |
| `/flujo-review <nivel> <aclaración>` | Lo mismo, y la aclaración (por ejemplo, "solo loopin-front") se le pasa al reviewer |
| `/flujo-review` + observaciones pegadas | Las observaciones son la ronda 1 y se empieza por el análisis. La ronda 2 corre igual |

- Una ronda 3 o posterior la pide el usuario respondiendo al informe ("dale", "otra
  ronda"). No hace falta volver a correr el comando: correrlo de nuevo arranca otro flujo
  desde la ronda 1.
- `xhigh` y `max` no se probaron dentro de un subagente.

### 1.2 Rondas

1. **Ronda 1:** revisa todo el diff no commiteado con el nivel elegido.
2. **Ronda 2:** arranca sola al cerrar la 1, aunque la 1 no haya encontrado nada.
   - Usa un subagente nuevo, sin el contexto de la ronda 1, que vuelve a revisar todo el
     diff con el mismo nivel. Es la segunda mirada independiente.
   - Recibe lo que las rondas anteriores descartaron o difirieron, con el motivo, para no
     reabrirlo sin evidencia nueva.
3. **Ronda 3 en adelante:** solo si el usuario la pide.
   - Revisa lo que cambió en la ronda anterior y las regresiones que pueda causar.
   - Revisa todo el diff solo si los fixes de la ronda anterior tocaron el diseño.

En cualquier ronda, también en las automáticas, las decisiones de negocio o de producto se
le consultan al usuario en el momento (sección 4).

### 1.3 Criterio de corte

Se aplica al cerrar la ronda 2 y cada una de las siguientes.

- **Bug crítico:** uno que se puede dar en un flujo real y que afecta plata, acceso o
  datos. No cuentan las decisiones de producto, la prolijidad, lo diferido ni los casos que
  no ocurren.
- **Si la ronda no trajo ningún bug crítico:** fin del flujo. El implementador entrega el
  informe (5.4).
- **Si trajo alguno:** a esa altura ya está arreglado y verificado, porque la ronda termina
  igual. El implementador entrega el informe y recomienda si hacer otra ronda, con el
  motivo y el alcance. Decide el usuario.
- **Si una ronda 3 o posterior sigue trayendo bugs críticos en la misma parte:** recomendar
  frenar y repensar el diseño de esa parte en lugar de seguir puliendo.

Costo de referencia con `high`: entre 160 y 250k tokens y entre 12 y 15 minutos por ronda.

### 1.4 El subagente reviewer

- **Tipo:** `general-purpose`, **no** `fork`, para que arranque sin el contexto del
  implementador. Uno nuevo por ronda.
- **Prompt:** el de la sección 5.1. Le pide invocar el skill `code-review` con la
  herramienta Skill y el nivel como argumento.
- **Canal:** su respuesta final es lo único que le llega al implementador. Por eso el
  prompt le exige las observaciones en texto. Cada vuelta siguiente es un `SendMessage` al
  ID del agente, que se reanuda con su contexto.
- **Límites:**
  - el usuario no lo ve en una pestaña ni puede hablarle directo;
  - vive mientras viva la sesión del implementador: si esa sesión se cierra a mitad de
    ronda, la ronda se pierde y hay que repetirla;
  - no ve el contexto del implementador: lo que necesite de rondas anteriores, se lo pasa
    el implementador.
- **Probado el 01/11/2026** con `low` y `high`: el skill corre desde el subagente, revisa los
  dos repos, verifica sus propias observaciones y cierra con "Ronda cerrada". Con `high`
  corre como un único agente, sin sub-revisores en paralelo.

---

## 2. Rol del implementador

### 2.1 Analizar

- **Siguiendo el `co-review.md` del repo al que pertenece cada observación:**
  - archivos de `Loopin/` → `Loopin/co-review.md`;
  - archivos de `loopin-front/` → `loopin-front/co-review.md`;
  - con un solo repo, el `co-review.md` de su raíz;
  - si una observación toca los dos repos, aplicar los dos.
- **Por cada observación:** veredicto (✅ válida · ❌ inválida · 🟡 parcial), justificación
  con evidencia del código, impacto, esfuerzo, fix propuesto (KISS) y la pregunta 1:
  "¿vale la pena resolverlo o es algo improbable de que ocurra?". Marcar si es un bug
  crítico (1.3).
- **No implementar nada en este paso.**

### 2.2 Acordar

- Mandarle el análisis al reviewer (5.2) y preguntarle si está de acuerdo.
- **Ante cada objeción:**
  - verificarla contra el código;
  - decir si coincido, si no, o si tengo una contrapropuesta;
  - si lo que dice está mal, decirlo con la evidencia.
- Las observaciones ya acordadas no se reabren, salvo que aparezca evidencia nueva.

### 2.3 Implementar lo acordado

- Tests para cada fix. Correr las suites que correspondan:
  - **Back:** `env\Scripts\python.exe -m pytest` desde la raíz de `Loopin/`.
  - **Front:** `pnpm test`, más tsc y lint sobre los archivos tocados. Si Node o pnpm no
    están en el PATH, agregarlos solo para el comando (en esta máquina, ver la sección
    "Entorno local" del `AGENTS.md` del workspace).
- **Verificar con `git diff` que cada edición quedó.** Si un archivo es CRLF, un reemplazo
  por script puede no aplicarse sin dar error. Preferir la herramienta Edit.
- Actualizar la documentación que corresponda (en el back, la tabla está en
  `agent-rules.md`).

### 2.4 Pedir verificación

- Después de **cada** tanda de fixes, también los chicos, avisarle al reviewer qué cambió y
  dónde mirarlo (5.3). Pedirle que verifique que quedó bien implementado y que no hay
  regresiones.
- Si el reviewer encuentra algo nuevo, vuelve a 2.1 solo para eso.

### 2.5 Cerrar

- **La ronda la cierra el reviewer, nunca el implementador.** No darla por cerrada hasta
  que el reviewer diga que está lista.
- **Al cerrar la ronda 1:** avisarle al usuario en una línea y lanzar la ronda 2.
- **Al cerrar la ronda 2 y cada una de las siguientes:** aplicar el criterio de corte (1.3)
  y entregar el informe (5.4).
- **No commitear** salvo que el usuario lo pida.

---

## 3. Rol del reviewer

- **Solo revisa: no edita archivos.** Un reviewer que edita se pisa con el implementador en
  el mismo working tree.
- Verifica contra el código real antes de afirmar algo, y sigue el `co-review.md` del repo
  correspondiente para juzgar.
- **Cada observación:** archivo:línea, qué pasa y un escenario concreto de falla.
- **Al responder un análisis:** acuerdo o desacuerdo por observación, con evidencia. Las
  contrapropuestas, concretas.
- **Al verificar fixes:** revisa cada fix contra lo acordado y busca regresiones.
- **Cuando no queda nada,** lo dice explícitamente: "Ronda cerrada" o "Listo". Esa frase es
  la condición de fin de la ronda.
- Contesta en español. Su respuesta final es el único canal: todo lo que quiera decir va
  ahí.

---

## 4. Reglas de frenado

| Situación | Qué se hace |
| --- | --- |
| El reviewer dice "Ronda cerrada" o "Listo" | Ronda 1: se lanza la ronda 2. Desde la 2: criterio de corte (1.3) e informe al usuario |
| 3 vueltas sin acuerdo en una misma observación | Se frena esa observación y decide el usuario, con las dos posturas resumidas |
| Hay una decisión de negocio o de producto (precios, alcance, UX, topes, políticas) | Decide el usuario, aunque los dos agentes coincidan |
| El subagente falla, no puede invocar el skill o no contesta | Se frena el flujo y se le avisa al usuario con el error. Que no conteste no es estar de acuerdo |
| Un fix necesita una acción que esta sesión no tiene permitida (por ejemplo, escribir en prod) | Se le pide al usuario. Nunca se le pide al reviewer que la haga |

Restricciones que valen siempre:

- **Acceso a bases:** las de `Loopin/AGENTS.md`, sección de acceso a bases. En producción,
  solo lecturas.
- **En el workspace completo:** también las del `AGENTS.md` de la raíz del workspace.
- **Nunca commitear** sin que el usuario lo pida.

---

## 5. Mensajes

La primera línea de cada mensaje tiene que entenderse sola: es lo que el usuario ve como
vista previa.

### 5.1 Prompt del subagente reviewer

```text
Sos el reviewer del flujo de REVIEW de <DIRECTORIO> (<repos que se revisan>), ronda <N>.
Leé REVIEW.md, sección 3, "Rol del reviewer", y seguila.
- Solo revisás: no edites, crees ni borres archivos.
- No commitees.
- No corras nada que escriba en bases de datos.

1. Invocá el skill code-review con la herramienta Skill (skill: "code-review", args:
   "<nivel> <aclaración o alcance, escrito completo>") sobre los cambios no commiteados
   (git -C <repo> por cada repo). Si no se puede invocar, decilo con el error exacto y
   revisá a mano con git diff y el co-review.md de cada repo.
2. Tu respuesta final es el único canal que me llega: incluí las observaciones en texto,
   además de ReportFindings si el skill lo pide. Por cada una: archivo:línea, qué pasa y
   un escenario de falla, verificado contra el código.
3. Primera línea de tu respuesta: si el skill corrió, si lanzó sub-revisores y si te faltó
   alguna herramienta.

[Desde la ronda 2] Ya descartado o diferido en rondas anteriores. No lo reabras sin
evidencia nueva:
- <observación>: <motivo>

[Desde la ronda 3] Alcance: revisá solo estos cambios de la ronda anterior y las
regresiones que puedan causar:
- <archivo o función>: <qué cambió>

Respondé en español. Después te mando mi análisis por mensaje. La ronda termina cuando vos
digas "Ronda cerrada".
```

El skill solo ve sus `args`, no el resto del prompt. Por eso el alcance va escrito completo
dentro de `args`, no como "el alcance de abajo". Si queda largo, va un resumen en `args` y
el detalle en el bloque de alcance, que el subagente usa para filtrar los hallazgos.

Con observaciones pegadas por el usuario (ronda 1), el implementador hace primero el
análisis y reemplaza los pasos 1 a 3 por esto:

```text
1. No corras code-review: las observaciones de esta ronda ya están. Abajo van con mi
   análisis (formato de REVIEW.md 5.2).
2. Verificá cada punto contra el código y decime, por observación, si estás de acuerdo.
3. Tu respuesta final es el único canal que me llega.
```

### 5.2 Análisis (implementador → reviewer)

Primera línea: `Análisis de la ronda N (K observaciones): ¿estás de acuerdo?`. Después,
una sección por observación con el formato de 2.1, y al final un resumen: resolver X,
diferir Y, descartar Z.

### 5.3 Verificación (implementador → reviewer)

Primera línea: `Ronda N: fixes aplicados, listos para revisar.`. Después, por cada fix: qué
cambió, archivo o función, los tests que lo cubren y cualquier desvío de lo acordado. Al
final, las suites corridas y sus resultados.

### 5.4 Informe al usuario (implementador → usuario)

Primera línea: `Ronda N cerrada: sin bugs críticos, fin del flujo.` o
`Ronda N cerrada: hubo bugs críticos (ya arreglados); recomiendo <otra ronda | cortar>.`

Después:

- una tabla con cada observación de la ronda, su veredicto final, qué se hizo (fix,
  diferida o descartada) y por qué; marcar las críticas;
- los tests corridos;
- lo que quedó pendiente;
- si corresponde, la recomendación: otra ronda o no, el motivo y el alcance;
- el recordatorio del orden de deploy, si hay uno pendiente.

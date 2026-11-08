# Design system de Loopin (referencia)

Referencia del design system de Loopin para quien toque UI en este repo. Es un
snapshot del export de Claude Design del 31/10/2026, que a su vez se armó desde el
repo laboratorio `loopin-design-system`. **Nada de esta carpeta se importa desde la
app**: es documentación.

## Qué manda

- **Lo que se publica** está en `src/app/styles/` y entra por `globals.css`:
  `lp-tokens.generated.css`, `lp-table.generated.css`, `lp-badge-alert.generated.css`
  y `lp-coupon.generated.css`. Los generan scripts de `loopin-design-system`; no se
  editan a mano.
- **Spec completa:** si tenés clonado `../loopin-design-system`, su `DESIGN.md` manda
  ante cualquier diferencia con esta carpeta.
- **Mobile** (`mobile/`, `packages/ui-client`) usa `packages/design-tokens`, no estos CSS.

### Diferencias con el front al 31/10/2026

| Snapshot | Front | Estado |
| --- | --- | --- |
| `tokens.css` | `lp-tokens.generated.css` | Iguales, salvo `--lp-avatar-size-sm/md/lg`, que solo están acá. |
| Bloque Table de `components.css` | `lp-table.generated.css` | El front es más nuevo: tiene orden por columna (`th[aria-sort]`, `.lp-table__sort`). |
| Bloque Coupon de `components.css` | `lp-coupon.generated.css` | El front es más nuevo: tiene la variante `--ticket`. |
| Bloques Badge y Alert | `lp-badge-alert.generated.css` | Lo que usa el front está igual acá. |
| Resto de `components.css` | — | Botones, cards, campos, modales, navegación, etc. todavía no se adoptaron. Si se adoptan, este es el contrato. |

Para adoptar un componente nuevo, su bloque se genera desde `loopin-design-system`
(scripts `build-lp-*-css.mjs`), igual que los `.generated.css` actuales. No se importa
`components.css` de esta carpeta ni se copia a mano en `globals.css`.

## Contenido

- `README.md`: este archivo. Reglas de contenido, interfaz e iconografía.
- [`components.md`](components.md): guía de uso, props y markup de referencia de cada componente `lp-*`.
- [`tokens.css`](tokens.css): tokens `--lp-*`, tema claro y oscuro.
- [`components.css`](components.css): todas las clases `lp-*`.
- [`assets/icons.svg`](assets/icons.svg): sprite de 33 íconos lineales.

Los logos que usa la app están en `public/logos/`.

## Voz y contenido

- **Idioma:** español rioplatense con voseo, siempre ("Usá cualquier correo válido",
  "¿Todavía no tenés una cuenta?"). Nunca tuteo ni formas mezcladas.
- **Tono:** cálido, claro y sin vueltas. Confirma las consecuencias antes de que pasen
  ("Se usarán 620 puntos. Podés cancelar antes de usarlo") y explica el porqué, no solo
  el qué ("Usaremos este correo para identificar tu cuenta").
- **Mayúsculas:** formato oración en todos lados, incluidos títulos y botones. Nunca
  texto todo en mayúsculas.
- **Botones:** empiezan con un verbo ("Registrar venta", "Activar beneficio", "Ver todos").
- **Números:** formato argentino, con punto de miles y coma decimal ("2.480 puntos",
  "18,6%"). Cifras tabulares para todo lo que se compara.
- **Confianza antes que celebración:** montos, fechas y condiciones nunca quedan ambiguos
  por un momento festivo. Un beneficio muestra costo en puntos y vencimiento antes de
  cualquier acción para activarlo.
- **Dato faltante:** se explica ("Sin datos"), nunca se muestra como cero.
- **Emoji:** no se usa como ícono ni con función. Como mucho, uno decorativo en un estado
  vacío o una celebración, y solo si no repite información del texto.
- **Sin cifras de relleno:** nada de "1.000+"; cada número es concreto.

## Fundamentos visuales

- **Color:** violeta es identidad y acción (`--lp-brand-*`: botón principal, links, foco,
  selección). Coral queda reservado para valor ganado o recompensa (`--lp-coral-*` →
  `--lp-color-reward*`), nunca para errores, advertencias ni acciones destructivas, que
  tienen sus escalas semánticas (rojo, ámbar, azul). Los neutros tienen un leve tinte
  violeta. Un solo acento de marca dominante por tarea. El azul de info es un canal
  semántico aparte, no un segundo color de marca. Tema claro y oscuro por tokens
  (`data-theme="dark"`), nunca invirtiendo o filtrando colores.
- **Tipografía:** Inter para todo. JetBrains Mono solo para valores numéricos o tabulares
  (puntos, montos, KPIs) y códigos, nunca para texto corrido. Títulos en formato oración
  con `text-wrap: balance`. Escala de 12px a 80px (`clamp()` en display). Interlineado:
  1.1 display, 1.25 títulos, 1.5 cuerpo, 1.65 lectura larga.
- **Espaciado:** escala estricta de base 4px (4 a 96px), sin valores intermedios sueltos.
  Antes de inventar un espaciado se cambia la composición o el texto.
- **Radios por rol:** 6px indicadores → 10px botones de ícono y controles compactos →
  14px inputs, popovers y alertas → 20px cards, cupones y modales → 28px paneles de marca
  o recompensa → pill para badges, chips y controles cápsula. Pill nunca va en cards,
  inputs ni modales.
- **Elevación:** cards y tiles estáticos son planos (borde y superficie, sin sombra). La
  sombra es solo para lo que flota sobre el contenido: barras sticky, popovers, menús,
  toasts y modales. Sin brillo en hover sobre superficies no interactivas.
- **Bordes:** líneas de 1px (`--lp-color-border`) hacen casi toda la separación. Es un
  sistema de bordes, no de sombras.
- **Fondos:** superficies de color planas, sin fotos, texturas ni degradados detrás de
  texto largo. El degradado (`--lp-gradient-brand`, `--lp-gradient-reward`, violeta
  profundo → coral, 135°) es solo para pocos momentos de marca, como un beneficio
  destacado o el panel de auth.
- **Movimiento:** corto y con propósito. 80ms instantáneo (presión), 120ms rápido
  (cambios chicos), 200ms base (hover, foco, aparición), 320ms lento (drawers, sheets).
  Sin loops decorativos, sin parallax y sin `transition: all`. Respeta
  `prefers-reduced-motion`.
- **Hover:** solo cambio de color. Los botones bajan un tono (token `-hover`) y los
  controles `ghost` suman un tinte neutro. Sin escalar ni agregar sombra.
- **Presión:** botones y botones de ícono bajan 1px (`translateY(1px)`, 80ms), sin escalar.
- **Foco:** siempre visible, anillo violeta `--lp-color-focus` de 3px o más con halo
  (`--lp-color-focus-halo`). Nunca solo por color ni suprimido.
- **Transparencia:** solo el scrim de modales y drawers (`--lp-color-overlay`). Sin
  backdrop blur ni glassmorphism.
- **Cards:** superficie plana, borde de 1px, radio de 20px, padding de 16 a 24px. La
  variante `raised` (sin borde, con sombra) solo cuando la posición o la interacción lo
  justifican. No se anidan cards: los subgrupos van con divisores o un tinte sutil. Los
  íconos dentro de una card van sin fondo de color.
- **Layout:** sidebar de 264px, topbar y bottom nav de 72px, contenedor de 1200px (1440px
  el ancho), 720px para lectura. Debajo de 1024px la sidebar pasa a overlay y aparece la
  bottom nav con 3 a 5 destinos. Una grilla uniforme de cards no es el layout por defecto
  de un dashboard: tablas, listas y espacio libre también cuentan.

## Iconografía

- Una sola familia lineal, en un sprite (`assets/icons.svg`, 33 símbolos). Se usa con
  `<svg class="lp-icon"><use href=".../icons.svg#nombre"/></svg>`, nunca redibujando el
  ícono en cada uso.
- Trazo de 1.75 a 2px, puntas y uniones redondeadas, `currentColor`.
- Tamaños: 16px compacto, 20px por defecto, 24px navegación.
- Sin emoji como ícono y sin mezclar íconos rellenos o duotono con la familia lineal en
  una misma superficie.
- Un botón de solo ícono lleva `aria-label` siempre.

## Tipografías

Inter y JetBrains Mono se cargan con `next/font/google` en `src/app/layout.tsx`. El
`@font-face` de `tokens.css` apunta a un archivo que no se copió acá: en la web no hace
falta.

# Componentes `lp-*`

Guía de uso, props y markup de referencia de cada componente del design system.
Los componentes React de este documento son la implementación de la galería del
design system: **no existen en el front ni se importan**. Lo que sirve es la
estructura de clases `lp-*`, los atributos ARIA y las reglas de uso. Los estilos
están en [`components.css`](components.css); el contexto, en [`README.md`](README.md).

## Acciones

### Button

Primitivo único para toda acción: un `<button>` real (o `as="a"` para un link), nunca un `div` clickeable. Variantes: `primary` (como máximo una por contexto), `secondary`, `ghost` (baja jerarquía) y `danger` (destructiva, con texto explícito). `loading` mantiene el ancho y oculta el label a la vista mientras muestra un `lp-spinner`. El label empieza con un verbo ("Activar beneficio", "Ver todos"). Altura mínima de 44px por área táctil: `size="sm"` achica solo la caja visual, nunca el área táctil.

Uso:

```jsx
<Button variant="primary" icon={<Icon name="plus"/>}>Registrar venta</Button>
```

Props:

```ts
import * as React from "react";

export interface ButtonProps {
  children: React.ReactNode;
  /** Visual variant. Default "primary". */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  /** Size modifier. Default is the standard 44px-min height. */
  size?: "sm" | "lg";
  /** Leading icon element, e.g. <Icon name="plus" />. Hidden while loading. */
  icon?: React.ReactNode;
  /** Trailing icon element, e.g. <Icon name="arrow-right" />. Hidden while loading. */
  iconTrailing?: React.ReactNode;
  /** Shows a spinner and hides the label text (kept for screen readers), disables re-activation. */
  loading?: boolean;
  disabled?: boolean;
  /** Stretches to 100% width. */
  full?: boolean;
  /** Render as a different element/component (e.g. "a" for a navigation link). Default "button". */
  as?: React.ElementType;
  className?: string;
}
```

Markup de referencia:

```jsx
import React from "react";

export function Button({
  children,
  variant = "primary",
  size,
  icon,
  iconTrailing,
  loading = false,
  disabled = false,
  full = false,
  as: Tag = "button",
  className = "",
  ...rest
}) {
  const classes = [
    "lp-button",
    `lp-button--${variant}`,
    size ? `lp-button--${size}` : "",
    full ? "lp-button--full" : "",
    className,
  ].filter(Boolean).join(" ");

  return (
    <Tag
      className={classes}
      disabled={Tag === "button" ? disabled : undefined}
      aria-disabled={Tag !== "button" && disabled ? "true" : undefined}
      aria-busy={loading ? "true" : undefined}
      {...rest}
    >
      {loading && <span className="lp-spinner" aria-hidden="true"></span>}
      {!loading && icon}
      <span className="lp-button__label">{children}</span>
      {!loading && iconTrailing}
    </Tag>
  );
}
```

### IconButton

Botón circular de 44px solo con ícono, para acciones compactas de toolbar o topbar (tema, notificaciones, cerrar). `label` es obligatorio y se vuelve `aria-label`, porque no hay texto visible. `pressed` agrega `aria-pressed` para toggles (por ejemplo, un filtro seleccionado). `variant="danger"` para una acción destructiva.

Uso:

```jsx
<IconButton label="Cerrar modal"><Icon name="close"/></IconButton>
```

Props:

```ts
import * as React from "react";

export interface IconButtonProps {
  children: React.ReactNode;
  /** Required accessible name — the icon alone never carries meaning on its own. */
  label: string;
  variant?: "danger";
  size?: "small";
  /** Toggle-button state, renders aria-pressed. */
  pressed?: boolean;
  disabled?: boolean;
  className?: string;
}
```

Markup de referencia:

```jsx
import React from "react";

export function IconButton({
  children,
  label,
  variant,
  size,
  pressed,
  disabled = false,
  className = "",
  ...rest
}) {
  const classes = [
    "lp-icon-button",
    variant ? `lp-icon-button--${variant}` : "",
    size ? `lp-icon-button--${size}` : "",
    className,
  ].filter(Boolean).join(" ");

  return (
    <button
      type="button"
      className={classes}
      aria-label={label}
      aria-pressed={pressed !== undefined ? String(pressed) : undefined}
      disabled={disabled}
      {...rest}
    >
      {children}
    </button>
  );
}
```

## Formularios

### Input

Anatomía completa del campo: label persistente, control, ícono inicial o acción final opcionales, texto de ayuda y mensaje de error, vinculados con `aria-describedby`. Pasá `error` en lugar de `helper` para mostrar una validación (borde danger y `aria-invalid`). Altura mínima de 44px. El placeholder siempre va con un `label` persistente, nunca solo.

Uso:

```jsx
<Input label="Correo electrónico" type="email" icon={<Icon name="mail"/>}
  helper="Usaremos este correo para identificar tu cuenta." />
```

Props:

```ts
import * as React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  id?: string;
  /** Leading icon element, e.g. <Icon name="mail" />. */
  icon?: React.ReactNode;
  /** Trailing inline action, e.g. a show/hide password button (<button class="lp-input-action">). */
  action?: React.ReactNode;
  /** Persistent helper text below the control. Hidden while an error is shown. */
  helper?: string;
  /** Error message; also sets aria-invalid and swaps the border to danger. */
  error?: string;
  /** Shows an "Opcional" tag next to the label. */
  optional?: boolean;
  className?: string;
}
```

Markup de referencia:

```jsx
import React from "react";

let uid = 0;

export function Input({
  label,
  id,
  icon,
  action,
  helper,
  error,
  optional = false,
  className = "",
  ...rest
}) {
  const inputId = id || `lp-input-${++uid}`;
  const helperId = helper ? `${inputId}-helper` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className={`lp-field ${error ? "has-error" : ""} ${className}`.trim()}>
      {label && (
        <div className="lp-field__header">
          <label className="lp-label" htmlFor={inputId}>{label}</label>
          {optional && <span className="lp-label__optional">Opcional</span>}
        </div>
      )}
      {icon || action ? (
        <div className="lp-input-shell">
          {icon}
          <input
            id={inputId}
            className="lp-input"
            aria-invalid={error ? "true" : undefined}
            aria-describedby={[helperId, errorId].filter(Boolean).join(" ") || undefined}
            {...rest}
          />
          {action}
        </div>
      ) : (
        <input
          id={inputId}
          className="lp-input"
          aria-invalid={error ? "true" : undefined}
          aria-describedby={[helperId, errorId].filter(Boolean).join(" ") || undefined}
          {...rest}
        />
      )}
      {helper && !error && <p className="lp-helper" id={helperId}>{helper}</p>}
      {error && (
        <p className="lp-field-error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}
```

### Select

`<select>` nativo con label, con el mismo estilo que Input.

Uso:

```jsx
<Select label="Sucursal" options={["Bakería Centro", "Bakería Nueva Córdoba"]} />
```

Props:

```ts
import * as React from "react";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  id?: string;
  helper?: string;
  /** Array of strings, or {value,label} objects. */
  options?: (string | { value: string; label: string })[];
  className?: string;
}
```

Markup de referencia:

```jsx
import React from "react";

let uid = 0;

export function Select({ label, id, helper, options = [], className = "", ...rest }) {
  const selectId = id || `lp-select-${++uid}`;
  return (
    <div className={`lp-field ${className}`.trim()}>
      {label && <label className="lp-label" htmlFor={selectId}>{label}</label>}
      <select id={selectId} className="lp-select" {...rest}>
        {options.map((opt) => (
          <option key={opt.value ?? opt} value={opt.value ?? opt}>
            {opt.label ?? opt}
          </option>
        ))}
      </select>
      {helper && <p className="lp-helper">{helper}</p>}
    </div>
  );
}
```

### Textarea

Texto multilínea con label; misma anatomía que Input (label, ayuda y error).

Uso:

```jsx
<Textarea label="Notas" placeholder="Detalles adicionales" />
```

Props:

```ts
import * as React from "react";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  id?: string;
  helper?: string;
  error?: string;
  className?: string;
}
```

Markup de referencia:

```jsx
import React from "react";

let uid = 0;

export function Textarea({ label, id, helper, error, className = "", ...rest }) {
  const areaId = id || `lp-textarea-${++uid}`;
  return (
    <div className={`lp-field ${error ? "has-error" : ""} ${className}`.trim()}>
      {label && <label className="lp-label" htmlFor={areaId}>{label}</label>}
      <textarea id={areaId} className="lp-textarea" aria-invalid={error ? "true" : undefined} {...rest} />
      {helper && !error && <p className="lp-helper">{helper}</p>}
      {error && <p className="lp-field-error">{error}</p>}
    </div>
  );
}
```

### Checkbox

Checkbox custom con el tilde dibujado en CSS. Soporta `checked`, `indeterminate` (se setea por ref en JS) y `disabled`.

Uso:

```jsx
<Checkbox name="remember">Mantener mi sesión iniciada</Checkbox>
```

Props:

```ts
import * as React from "react";

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  children: React.ReactNode;
  className?: string;
}
```

Markup de referencia:

```jsx
import React from "react";

export function Checkbox({ children, className = "", ...rest }) {
  return (
    <label className={`lp-check ${className}`.trim()}>
      <input className="lp-check__input" type="checkbox" {...rest} />
      {children}
    </label>
  );
}
```

### Switch

Interruptor para ajustes binarios que se aplican al instante, sin botón "Guardar".

Uso:

```jsx
<Switch defaultChecked>Modo oscuro</Switch>
```

Props:

```ts
import * as React from "react";

export interface SwitchProps extends React.InputHTMLAttributes<HTMLInputElement> {
  children: React.ReactNode;
  className?: string;
}
```

Markup de referencia:

```jsx
import React from "react";

export function Switch({ children, className = "", ...rest }) {
  return (
    <label className={`lp-switch ${className}`.trim()}>
      <input className="lp-switch__input" type="checkbox" role="switch" {...rest} />
      <span className="lp-switch__track" aria-hidden="true"></span>
      {children}
    </label>
  );
}
```

## Feedback

### Alert

Banner en línea que forma parte del contenido (no es un toast flotante): confirma, advierte o explica una condición que bloquea. Pasá `action` (normalmente un Button `ghost`, por ejemplo "Reintentar") para un error recuperable. Los cuatro tonos comparten anatomía y padding; solo cambia el tono.

En el front: `src/app/styles/lp-badge-alert.generated.css`.

Uso:

```jsx
<Alert variant="warning" title="Hay puntos por vencer">Usá 320 puntos antes del 18 de agosto.</Alert>
```

Props:

```ts
import * as React from "react";

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "info" | "success" | "warning" | "danger";
  title?: string;
  children: React.ReactNode;
  /** Optional action element, e.g. a ghost Button ("Reintentar"). */
  action?: React.ReactNode;
  /** Override the default per-variant icon (sprite symbol id). */
  icon?: string;
  /** Relative path prefix back to the project root for the icon sprite. */
  base?: string;
  className?: string;
}
```

Markup de referencia:

```jsx
import React from "react";

const ICONS = { info: "info", success: "check", warning: "alert", danger: "alert" };

export function Alert({ variant = "info", title, children, action, icon, base = "", className = "", ...rest }) {
  return (
    <div className={`lp-alert lp-alert--${variant} ${className}`.trim()} {...rest}>
      <svg className="lp-icon" width={20} height={20} aria-hidden="true">
        <use href={`${base}assets/icons.svg#${icon || ICONS[variant]}`} />
      </svg>
      <div>
        {title && <strong>{title}</strong>}
        <p>{children}</p>
      </div>
      {action && <div className="lp-alert__action">{action}</div>}
    </div>
  );
}
```

### Badge

Pastilla de estado, cantidad o condición. El texto lleva el significado; el color nunca lo lleva solo. No es para una oración: si es más largo que una etiqueta, usá Alert.

En el front: `src/app/styles/lp-badge-alert.generated.css`.

Uso:

```jsx
<Badge variant="success">Acreditada</Badge>
```

Props:

```ts
import * as React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
  variant?: "brand" | "success" | "warning" | "danger" | "info" | "reward";
  /** Shows a small leading color dot. */
  dot?: boolean;
  className?: string;
}
```

Markup de referencia:

```jsx
import React from "react";

export function Badge({ children, variant, dot = false, className = "", ...rest }) {
  const classes = [
    "lp-badge",
    variant ? `lp-badge--${variant}` : "",
    dot ? "lp-badge--dot" : "",
    className,
  ].filter(Boolean).join(" ");
  return (
    <span className={classes} {...rest}>
      {children}
    </span>
  );
}
```

### Toast

Confirmación transitoria en una región fija: confirma una consecuencia breve y nunca lleva información necesaria para terminar una tarea. Va dentro de un contenedor fijo `<div className="lp-toast-region" aria-live="polite">`. El de éxito puede cerrarse solo; uno de error con acción queda hasta que haya interacción.

Uso:

```jsx
<Toast variant="success" title="Venta acreditada" onClose={() => {}}>Se sumaron 184 puntos a Sofía.</Toast>
```

Props:

```ts
export interface ToastProps {
  variant?: "info" | "success" | "warning" | "danger";
  title?: string;
  children: string;
  /** Called when the close button is pressed; omit to hide the close button. */
  onClose?: () => void;
  base?: string;
}
```

Markup de referencia:

```jsx
import React from "react";

export function Toast({ variant = "info", title, children, onClose, base = "" }) {
  return (
    <div className={`lp-toast lp-toast--${variant}`} role="status">
      <span className="lp-toast__icon">
        <svg className="lp-icon" width={18} height={18} aria-hidden="true">
          <use href={`${base}assets/icons.svg#${variant === "danger" || variant === "warning" ? "alert" : "check"}`} />
        </svg>
      </span>
      <div className="lp-toast__body">
        {title && <strong>{title}</strong>}
        <span>{children}</span>
      </div>
      {onClose && (
        <button type="button" className="lp-icon-button lp-icon-button--small lp-toast__close" aria-label="Cerrar" onClick={onClose}>
          <svg className="lp-icon" width={16} height={16} aria-hidden="true">
            <use href={`${base}assets/icons.svg#close`} />
          </svg>
        </button>
      )}
    </div>
  );
}
```

### EmptyState

Placeholder con borde punteado para una lista, búsqueda o tabla sin resultados. Usá `compact` dentro de una tabla o un panel angosto.

Uso:

```jsx
<EmptyState icon="search" title="No encontramos movimientos" description="Probá con otro nombre o estado." />
```

Props:

```ts
import * as React from "react";

export interface EmptyStateProps {
  /** Sprite symbol id shown in the circular visual. Default "search". */
  icon?: string;
  title: string;
  description?: string;
  /** Action button(s), e.g. a primary Button. */
  actions?: React.ReactNode;
  /** Smaller variant for use inside a table or panel. */
  compact?: boolean;
  base?: string;
}
```

Markup de referencia:

```jsx
import React from "react";

export function EmptyState({ icon = "search", title, description, actions, compact = false, base = "" }) {
  return (
    <div className={`lp-empty-state ${compact ? "lp-empty-state--compact" : ""}`.trim()}>
      <span className="lp-empty-state__visual">
        <svg className="lp-icon" width={24} height={24} aria-hidden="true">
          <use href={`${base}assets/icons.svg#${icon}`} />
        </svg>
      </span>
      <strong className="lp-empty-state__title">{title}</strong>
      {description && <p className="lp-empty-state__description">{description}</p>}
      {actions && <div className="lp-empty-state__actions">{actions}</div>}
    </div>
  );
}
```

## Datos

### Card

Card estructural: superficie plana, borde y radio de 20px. Se arma con `Card.Header`, `Card.Body` y `Card.Footer`. No se anidan cards: para subgrupos, un divisor. Una card interactiva envuelve un link o botón real como único destino, nunca un `div` clickeable con controles adentro.

Uso:

```jsx
<Card>
  <Card.Body>
    <h3>Bakería Centro</h3>
    <p>Sucursal activa</p>
  </Card.Body>
</Card>
```

Props:

```ts
import * as React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  /** Default is flat/bordered. "raised" adds shadow and drops the border — use sparingly. */
  variant?: "raised";
  /** Adds hover border + shadow-xs feedback; wrap the whole card in a real link/button when used. */
  interactive?: boolean;
  className?: string;
}
```

Markup de referencia:

```jsx
import React from "react";

export function Card({ children, variant, interactive = false, className = "", ...rest }) {
  const classes = [
    "lp-card",
    variant ? `lp-card--${variant}` : "",
    interactive ? "lp-card--interactive" : "",
    className,
  ].filter(Boolean).join(" ");
  return <div className={classes} {...rest}>{children}</div>;
}

Card.Header = function CardHeader({ children }) {
  return <div className="lp-card__header">{children}</div>;
};
Card.Body = function CardBody({ children }) {
  return <div className="lp-card__body">{children}</div>;
};
Card.Footer = function CardFooter({ children }) {
  return <div className="lp-card__footer">{children}</div>;
};
```

### Kpi

Tile de una métrica: label, valor grande con cifras tabulares y una fila de tendencia opcional que separa *dirección* (la flecha: sube, baja, estable) de *sentimiento* (el color: positivo, negativo, neutro). Que una métrica baje no siempre es malo. Si la métrica no está disponible, el valor es "Sin datos", nunca "0".

Uso:

```jsx
<Kpi label="Clientes activos" value="846" icon="users"
  trend={{ delta: "8,1%", direction: "up", sentiment: "positive" }}
  comparison="vs. período anterior" note="64 nuevos este mes" />
```

Props:

```ts
export interface KpiProps {
  label: string;
  value: string;
  /** Sprite symbol id for the small heading icon. */
  icon?: string;
  /** Direction (up/down/flat) is separate from sentiment (positive/negative/neutral) per DESIGN.md §10.6. */
  trend?: { delta: string; direction: "up" | "down" | "flat"; sentiment: "positive" | "negative" | "neutral" };
  comparison?: string;
  note?: string;
  base?: string;
}
```

Markup de referencia:

```jsx
import React from "react";

export function Kpi({ label, value, icon, trend, comparison, note, base = "" }) {
  return (
    <article className="lp-kpi">
      <div className="lp-kpi__heading">
        {icon && (
          <span className="lp-kpi__icon">
            <svg className="lp-icon" width={18} height={18} aria-hidden="true">
              <use href={`${base}assets/icons.svg#${icon}`} />
            </svg>
          </span>
        )}
        <p className="lp-kpi__label">{label}</p>
      </div>
      <strong className="lp-kpi__value">{value}</strong>
      {trend && (
        <div className="lp-kpi__comparison">
          <span className={`lp-trend lp-trend--${trend.sentiment} lp-trend--${trend.direction}`}>
            <span className="lp-trend__direction" aria-hidden="true"></span>
            {trend.delta}
          </span>
          <span>{comparison}</span>
        </div>
      )}
      {note && <p className="lp-kpi__note">{note}</p>}
    </article>
  );
}
```

### Table

Tabla con borde y scroll horizontal. Las columnas numéricas se alinean a la derecha con cifras tabulares. Para el caso sin resultados va con `EmptyState`, y las columnas de estado usan un `Badge` en una celda `render`.

En el front: `src/app/styles/lp-table.generated.css` (más nuevo que este snapshot: suma orden por columna).

Uso:

```jsx
<Table
  columns={[{key:"customer",label:"Cliente"},{key:"points",label:"Puntos",numeric:true}]}
  rows={[{customer:"Sofía Torres",points:"+184 pts"}]}
/>
```

Props:

```ts
import * as React from "react";

export interface TableColumn {
  key: string;
  label: string;
  numeric?: boolean;
  render?: (row: any) => React.ReactNode;
}

export interface TableProps {
  columns: TableColumn[];
  rows: any[];
  caption?: string;
  getRowKey?: (row: any) => string | number;
  className?: string;
}
```

Markup de referencia:

```jsx
import React from "react";

export function Table({ columns, rows, caption, getRowKey, className = "" }) {
  return (
    <div className={`lp-table-wrap ${className}`.trim()}>
      <table className="lp-table">
        {caption && <caption className="lp-visually-hidden">{caption}</caption>}
        <thead>
          <tr>
            {columns.map((col) => (
              <th scope="col" key={col.key} className={col.numeric ? "lp-table__numeric" : undefined}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={getRowKey ? getRowKey(row) : i}>
              {columns.map((col) => (
                <td key={col.key} className={col.numeric ? "lp-table__numeric" : undefined} data-label={col.label}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

### Coupon

Familia de cupones y beneficios: el costo en puntos y el vencimiento se ven antes de cualquier acción de canje (confianza antes que celebración). `tone="featured"` y `"brand"` usan el degradado reservado violeta → coral: una sola card destacada por pantalla, no todas.

En el front: `src/app/styles/lp-coupon.generated.css` (más nuevo que este snapshot: suma la variante `--ticket`).

Uso:

```jsx
<Coupon eyebrow="Beneficio destacado" title="Café y medialuna" business="Bakería" points={620} expires="12 días" tone="featured" />
```

Props:

```ts
export interface CouponProps {
  eyebrow: string;
  title: string;
  business: string;
  points: number;
  expires: string;
  /** Visual tone. "default" is the coral reward surface; "featured" and "brand" use the gradient; "night" uses the inverse surface. */
  tone?: "default" | "featured" | "brand" | "night";
  action?: string;
  base?: string;
}
```

Markup de referencia:

```jsx
import React from "react";

export function Coupon({ eyebrow, title, business, points, expires, tone = "default", action = "Usar ahora", base = "" }) {
  const toneClass = tone === "default" ? "lp-coupon-card" : `lp-coupon-card lp-coupon-card--${tone}`;
  return (
    <article className={toneClass}>
      <div className="lp-coupon-card__header">
        <span className="lp-coupon-card__eyebrow">{eyebrow}</span>
      </div>
      <div className="lp-coupon-card__content">
        <h3 className="lp-coupon-card__title">{title}</h3>
        <p className="lp-coupon-card__meta">{business} · {points} pts · vence en {expires}</p>
      </div>
      <button type="button" className="lp-reward-card__action">
        {action}
        <svg className="lp-icon" width={16} height={16} aria-hidden="true">
          <use href={`${base}assets/icons.svg#arrow-right`} />
        </svg>
      </button>
    </article>
  );
}
```

## Navegación

### Sidebar

Sidebar de escritorio de 264px: marca, links agrupados (`{label: "__group__", title}` renderiza el título de una sección) y slot de pie. Debajo de 1024px pasa a overlay off-canvas (reglas responsive de `components.css`); en mobile va con `BottomNav` en lugar de achicar la sidebar.

Uso:

```jsx
<Sidebar brand={<a href="#"><img src="../../assets/logo.svg" height="24"/></a>}
  items={[{title:"Resumen", icon:"home", href:"#", active:true}, {label:"__group__", title:"Crecimiento"}, {title:"Campañas", icon:"trend", href:"#"}]} />
```

Props:

```ts
import * as React from "react";

export interface SidebarItem {
  /** Pass label:"__group__" with a title to render a section label instead of a link. */
  label?: "__group__";
  title: string;
  href?: string;
  icon?: string;
  active?: boolean;
}

export interface SidebarProps {
  /** Brand/logo element rendered at the top. */
  brand?: React.ReactNode;
  items: SidebarItem[];
  /** Footer element (e.g. user menu, "back to lab" link). */
  footer?: React.ReactNode;
  base?: string;
}
```

Markup de referencia:

```jsx
import React from "react";

export function Sidebar({ brand, items, footer, base = "" }) {
  return (
    <aside className="lp-sidebar">
      {brand}
      <nav className="lp-sidebar__nav">
        {items.map((item, i) =>
          item.label === "__group__" ? (
            <span key={i} className="lp-sidebar__label">{item.title}</span>
          ) : (
            <a
              key={i}
              href={item.href || "#"}
              className={`lp-sidebar__link ${item.active ? "lp-sidebar__link--active" : ""}`.trim()}
              aria-current={item.active ? "page" : undefined}
            >
              {item.icon && (
                <svg className="lp-icon" width={20} height={20} aria-hidden="true">
                  <use href={`${base}assets/icons.svg#${item.icon}`} />
                </svg>
              )}
              {item.title}
            </a>
          )
        )}
      </nav>
      {footer && <div className="lp-sidebar__footer">{footer}</div>}
    </aside>
  );
}
```

### Topbar

Barra superior sticky: slot inicial opcional (botón de menú en mobile), eyebrow y título, y acciones al final.

Uso:

```jsx
<Topbar eyebrow="Sucursal activa" title="Bakería Centro" actions={<IconButton label="Notificaciones"><Icon name="bell"/></IconButton>} />
```

Props:

```ts
import * as React from "react";

export interface TopbarProps {
  title?: string;
  eyebrow?: string;
  /** Actions rendered at the end (IconButtons, primary Button). */
  actions?: React.ReactNode;
  /** Leading slot, e.g. a mobile menu IconButton. */
  start?: React.ReactNode;
}
```

Markup de referencia:

```jsx
import React from "react";

export function Topbar({ title, eyebrow, actions, start }) {
  return (
    <header className="lp-topbar">
      <div className="lp-merchant-topbar__start" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        {start}
        {(title || eyebrow) && (
          <div>
            {eyebrow && <span className="lp-merchant-topbar__eyebrow">{eyebrow}</span>}
            {title && <strong className="lp-topbar__title">{title}</strong>}
          </div>
        )}
      </div>
      {actions && <div className="lp-topbar__actions">{actions}</div>}
    </header>
  );
}
```

### BottomNav

Barra inferior fija en mobile para 3 a 5 destinos principales. Se oculta en escritorio (≥ 1024px) a favor de `Sidebar`.

Uso:

```jsx
<BottomNav items={[{label:"Inicio",icon:"home",active:true},{label:"Beneficios",icon:"gift"},{label:"Explorar",icon:"compass"},{label:"Perfil",icon:"user"}]} />
```

Props:

```ts
export interface BottomNavItem {
  label: string;
  icon: string;
  href?: string;
  active?: boolean;
}

export interface BottomNavProps {
  items: BottomNavItem[];
  base?: string;
}
```

Markup de referencia:

```jsx
import React from "react";

export function BottomNav({ items, base = "" }) {
  return (
    <nav className="lp-bottom-nav" aria-label="Navegación principal">
      {items.map((item, i) => (
        <a key={i} href={item.href || "#"} className={item.active ? "is-active" : ""} aria-current={item.active ? "page" : undefined}>
          <svg className="lp-icon" width={22} height={22} aria-hidden="true">
            <use href={`${base}assets/icons.svg#${item.icon}`} />
          </svg>
          <span>{item.label}</span>
        </a>
      ))}
    </nav>
  );
}
```

### Tabs

Pestañas accesibles por teclado que alternan paneles hermanos, para vistas dentro de una misma pantalla. No son navegación global.

Uso:

```jsx
<Tabs tabs={[{id:"actions",label:"Acciones",content:<div>...</div>},{id:"forms",label:"Formularios",content:<div>...</div>}]} />
```

Props:

```ts
import * as React from "react";

export interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

export interface TabsProps {
  tabs: TabItem[];
  defaultIndex?: number;
}
```

Markup de referencia:

```jsx
import React, { useState } from "react";

export function Tabs({ tabs, defaultIndex = 0 }) {
  const [active, setActive] = useState(defaultIndex);
  return (
    <div className="lp-tabs">
      <div className="lp-tab-list" role="tablist">
        {tabs.map((tab, i) => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            className="lp-tab"
            type="button"
            role="tab"
            aria-selected={active === i}
            aria-controls={`panel-${tab.id}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab, i) =>
        active === i ? (
          <div key={tab.id} id={`panel-${tab.id}`} className="lp-tab-panel" role="tabpanel" aria-labelledby={`tab-${tab.id}`}>
            {tab.content}
          </div>
        ) : null
      )}
    </div>
  );
}
```

## Overlays

### Modal

Diálogo centrado con scrim y estructura para atrapar el foco (`role="dialog"`, `aria-modal`), con header, body y footer. No se anidan modales: un flujo más largo pasa a ser su propia pantalla. En el front, los modales de paneles encargado y admin siguen a `ConfirmDialog` (ver `AGENTS.md`).

Uso:

```jsx
<Modal open title="¿Activar este beneficio?" onClose={() => {}} footer={<><Button variant="ghost">Volver</Button><Button variant="primary">Activar</Button></>}>
  Se usarán 620 puntos. El cupón queda disponible por 30 minutos.
</Modal>
```

Props:

```ts
import * as React from "react";

export interface ModalProps {
  open: boolean;
  title: string;
  children: React.ReactNode;
  /** Footer actions, typically a ghost + primary Button pair. */
  footer?: React.ReactNode;
  onClose?: () => void;
  base?: string;
}
```

Markup de referencia:

```jsx
import React from "react";

export function Modal({ open, title, children, footer, onClose, base = "" }) {
  return (
    <div className="lp-modal-backdrop" data-state={open ? "open" : "closed"}>
      <div className="lp-modal" role="dialog" aria-modal="true" aria-labelledby="lp-modal-title">
        <div className="lp-modal__header">
          <h2 className="lp-modal__title" id="lp-modal-title">{title}</h2>
          {onClose && (
            <button type="button" className="lp-icon-button" aria-label="Cerrar" onClick={onClose}>
              <svg className="lp-icon" width={20} height={20} aria-hidden="true">
                <use href={`${base}assets/icons.svg#close`} />
              </svg>
            </button>
          )}
        </div>
        <div className="lp-modal__body">{children}</div>
        {footer && <div className="lp-modal__footer">{footer}</div>}
      </div>
    </div>
  );
}
```

### Tooltip

Etiqueta en hover o foco, sobre todo para aclarar un control de solo ícono además de su `aria-label`.

Uso:

```jsx
<Tooltip content="Cambiar tema"><IconButton label="Cambiar tema"><Icon name="moon"/></IconButton></Tooltip>
```

Props:

```ts
import * as React from "react";

export interface TooltipProps {
  children: React.ReactNode;
  content: string;
  position?: "top" | "bottom";
}
```

Markup de referencia:

```jsx
import React from "react";

export function Tooltip({ children, content, position = "top" }) {
  return (
    <span className={`lp-tooltip ${position === "bottom" ? "lp-tooltip--bottom" : ""}`.trim()}>
      {children}
      <span className="lp-tooltip__content" role="tooltip">{content}</span>
    </span>
  );
}
```

## Íconos

### Icon

Un glifo del sprite lineal único de Loopin (`assets/icons.svg`): se usa para todo ícono en lugar de dibujar un SVG nuevo. Hereda `currentColor` (`stroke: currentColor` de `.lp-icon`). Un botón de solo ícono igual necesita `aria-label`. Símbolos disponibles: `home`, `gift`, `ticket`, `compass`, `store`, `user`, `users`, `cart`, `wallet`, `bell`, `search`, `plus`, `arrow-right`, `arrow-up-right`, `chevron-down`, `chevron-left`, `check`, `close`, `info`, `alert`, `trend`, `calendar`, `settings`, `sun`, `moon`, `menu`, `more`, `lock`, `mail`, `eye`, `sparkle`, `logout`, `download`.

Uso:

```jsx
<Icon name="gift" size={20} />
```

Props:

```ts
export interface IconProps {
  /** Symbol id from assets/icons.svg — e.g. "home", "gift", "ticket", "search" */
  name: string;
  /** Pixel size, applies to both width and height. Default 20. */
  size?: number;
  /** Relative path prefix to the project root, e.g. "../../" from a two-levels-deep page. Default "" (page is at project root). */
  base?: string;
  className?: string;
}
```

Markup de referencia:

```jsx
import React from "react";

export function Icon({ name, size = 20, base = "", className = "", ...rest }) {
  return (
    <svg
      className={`lp-icon ${className}`.trim()}
      width={size}
      height={size}
      aria-hidden="true"
      {...rest}
    >
      <use href={`${base}assets/icons.svg#${name}`} />
    </svg>
  );
}
```

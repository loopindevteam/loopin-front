import type { ReactNode, HTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '@/utils/utils';

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger';

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
    variant?: AlertVariant;
    title?: string;
    children: ReactNode;
    /** Acción opcional, por ejemplo un Button `ghost` ("Reintentar"). */
    action?: ReactNode;
    /** Reemplaza el ícono por defecto de la variante. */
    icon?: LucideIcon;
}

const ICONS: Record<AlertVariant, LucideIcon> = {
    info: Info,
    success: CheckCircle2,
    warning: AlertTriangle,
    danger: AlertTriangle,
};

/**
 * Banner en línea del design system (`design-system/components.md`, Alert),
 * con la CSS de `lp-badge-alert.generated.css`. Es parte del contenido, no un
 * toast: explica una condición y, si se puede recuperar, ofrece la acción.
 */
export default function Alert({
    variant = 'info',
    title,
    children,
    action,
    icon,
    className,
    role,
    ...rest
}: AlertProps) {
    const Icon = icon ?? ICONS[variant];
    return (
        <div
            className={cn('lp-alert', `lp-alert--${variant}`, className)}
            role={role ?? (variant === 'danger' ? 'alert' : 'status')}
            {...rest}
        >
            <Icon className="lp-alert__icon" size={20} aria-hidden />
            <div className="lp-alert__content">
                {title ? <p className="lp-alert__title">{title}</p> : null}
                <div className="lp-alert__message">{children}</div>
            </div>
            {action ? <div className="lp-alert__action">{action}</div> : null}
        </div>
    );
}

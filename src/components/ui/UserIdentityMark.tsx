'use client';

import { formatClienteIdTag, getUserInitials } from '@/lib/client/userIdentity';
import { cn } from '@/utils/utils';

export interface UserIdentityMarkProps {
    nombre?: string | null;
    apellido?: string | null;
    /** Fallback si no hay nombre/apellido separados. */
    nombreCompleto?: string | null;
    username?: string | null;
    email?: string | null;
    /** Id numérico de cliente (`cli_id`). Solo se muestra si viene. */
    cliId?: string | number | null;
    /** @deprecated No usar para UI; preferir `cliId`. */
    usuId?: string | number | null;
    /** Diámetro del círculo de iniciales. */
    size?: number;
    /** Variante sobre fondo brand (sidebar) o superficie clara (perfil). */
    tone?: 'onBrand' | 'surface';
    /**
     * Si true, muestra nombre (+ email + #cli_id) al lado del círculo.
     * Desactivar en sidebar colapsado / top bar compacto.
     */
    showDetails?: boolean;
    className?: string;
    nameClassName?: string;
    emailClassName?: string;
    idClassName?: string;
}

function resolveDisplayName(input: {
    nombre?: string | null;
    apellido?: string | null;
    nombreCompleto?: string | null;
    username?: string | null;
}): string {
    const fromParts = [input.nombre, input.apellido]
        .map((v) => v?.trim())
        .filter(Boolean)
        .join(' ');
    if (fromParts) return fromParts;
    const full = input.nombreCompleto?.trim();
    if (full) return full;
    return input.username?.trim() || '';
}

/**
 * Identidad de usuario: iniciales + nombre (+ email + `#cli_id` si viene).
 * Sin foto ni Firebase UID.
 */
export function UserIdentityMark({
    nombre,
    apellido,
    nombreCompleto,
    username,
    email,
    cliId,
    size = 48,
    tone = 'onBrand',
    showDetails = true,
    className,
    nameClassName,
    emailClassName,
    idClassName,
}: UserIdentityMarkProps) {
    const initials = getUserInitials({
        nombre,
        apellido,
        nombreCompleto,
        username,
    });
    const displayName = resolveDisplayName({
        nombre,
        apellido,
        nombreCompleto,
        username,
    });
    const emailText = email?.trim() || '';
    const idTag = formatClienteIdTag(cliId);
    const glyphSize = Math.max(11, Math.round(size * 0.34));
    const onBrand = tone === 'onBrand';
    const hasDetails = Boolean(displayName || emailText || idTag);

    return (
        <div className={cn('flex min-w-0 items-center gap-3', className)}>
            <div
                className={cn(
                    'flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold tracking-wide',
                    onBrand
                        ? 'border border-white/25 bg-white text-[var(--lp-color-action-primary)] shadow-md'
                        : 'border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] text-[var(--lp-color-action-primary)]'
                )}
                style={{ width: size, height: size, minWidth: size, minHeight: size }}
                role="img"
                aria-label={
                    displayName
                        ? `Usuario ${displayName}${idTag ? ` ${idTag}` : ''}`
                        : `Usuario ${initials}`
                }
            >
                <span
                    className="leading-none"
                    style={{ fontSize: glyphSize }}
                    aria-hidden
                >
                    {initials}
                </span>
            </div>
            {showDetails && hasDetails ? (
                <div className="min-w-0 flex-1">
                    {displayName ? (
                        <p
                            className={cn(
                                'truncate font-semibold leading-tight',
                                onBrand ? 'text-white' : 'text-[var(--lp-color-text)]',
                                nameClassName
                            )}
                        >
                            {displayName}
                        </p>
                    ) : null}
                    {idTag ? (
                        <p
                            className={cn(
                                'mt-0.5 truncate text-sm font-semibold tabular-nums leading-tight',
                                onBrand ? 'text-white/90' : 'text-[var(--lp-color-text)]',
                                idClassName
                            )}
                        >
                            {idTag}
                        </p>
                    ) : null}
                    {emailText ? (
                        <p
                            className={cn(
                                'mt-0.5 truncate text-sm leading-tight',
                                onBrand
                                    ? 'text-white/80'
                                    : 'text-[var(--lp-color-text-secondary)]',
                                emailClassName
                            )}
                        >
                            {emailText}
                        </p>
                    ) : null}
                </div>
            ) : null}
        </div>
    );
}

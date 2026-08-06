'use client';

import { Check, Shield, Store } from 'lucide-react';
import {
    STAFF_ROLE_COPY,
    STAFF_ROLE_ENCARGADO,
    STAFF_ROLE_OPERATIVO,
} from '@/lib/business/staff';
import type { BusinessUserRole } from '@/types/domain/staff';
import { PANEL_CONTROL_RADIUS } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';

interface StaffRoleSelectorProps {
    value: BusinessUserRole;
    onChange: (value: BusinessUserRole) => void;
    disabled?: boolean;
}

const ROLE_OPTIONS = [
    {
        role: STAFF_ROLE_OPERATIVO,
        icon: Store,
    },
    {
        role: STAFF_ROLE_ENCARGADO,
        icon: Shield,
    },
] as const;

export default function StaffRoleSelector({
    value,
    onChange,
    disabled = false,
}: StaffRoleSelectorProps) {
    return (
        <fieldset className="space-y-2" disabled={disabled}>
            <legend className="mb-1 block text-sm font-medium text-[var(--lp-color-text)]">
                Tipo de usuario
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
                {ROLE_OPTIONS.map(({ role, icon: Icon }) => {
                    const copy = STAFF_ROLE_COPY[role];
                    const selected = value === role;

                    return (
                        <label
                            key={role}
                            className={cn(
                                'relative cursor-pointer border p-3 transition-colors',
                                PANEL_CONTROL_RADIUS,
                                selected
                                    ? 'border-[var(--lp-color-action-primary)] bg-[var(--lp-color-action-secondary)]'
                                    : 'border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] hover:bg-[var(--lp-color-surface-subtle)]',
                                disabled && 'cursor-not-allowed opacity-60'
                            )}
                        >
                            <input
                                type="radio"
                                name="staff-role"
                                value={role}
                                checked={selected}
                                onChange={() => onChange(role)}
                                className="sr-only"
                                disabled={disabled}
                            />
                            <div className="flex items-start gap-2.5">
                                <span
                                    className={cn(
                                        'flex size-9 shrink-0 items-center justify-center border',
                                        PANEL_CONTROL_RADIUS,
                                        selected
                                            ? 'border-[var(--lp-brand-200)] bg-[var(--lp-color-surface-raised)] text-[var(--lp-color-action-primary)]'
                                            : 'border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] text-[var(--lp-color-text-secondary)]'
                                    )}
                                >
                                    <Icon className="size-4" aria-hidden />
                                </span>
                                <div className="min-w-0 flex-1 pr-5">
                                    <span className="block text-sm font-semibold text-[var(--lp-color-text)]">
                                        {copy.label}
                                    </span>
                                    <span className="mt-1 block text-xs leading-snug text-[var(--lp-color-text-secondary)]">
                                        {copy.description}
                                    </span>
                                </div>
                            </div>
                            {selected ? (
                                <span
                                    className={cn(
                                        'absolute right-2.5 top-2.5 flex size-5 items-center justify-center bg-[var(--lp-color-action-primary)] text-[var(--lp-color-action-on-primary)]',
                                        PANEL_CONTROL_RADIUS
                                    )}
                                >
                                    <Check className="size-3" strokeWidth={3} aria-hidden />
                                </span>
                            ) : null}
                        </label>
                    );
                })}
            </div>
        </fieldset>
    );
}

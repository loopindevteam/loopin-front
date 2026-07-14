'use client';

import { Check, Shield, Store } from 'lucide-react';
import {
    STAFF_ROLE_COPY,
    STAFF_ROLE_ENCARGADO,
    STAFF_ROLE_OPERATIVO,
} from '@/lib/business/staff';
import type { BusinessUserRole } from '@/types/domain/staff';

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
        <fieldset className="space-y-3" disabled={disabled}>
            <legend className="mb-2 block text-xs font-medium text-[var(--violet)]">
                Tipo de usuario
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
                {ROLE_OPTIONS.map(({ role, icon: Icon }) => {
                    const copy = STAFF_ROLE_COPY[role];
                    const selected = value === role;

                    return (
                        <label
                            key={role}
                            className={`relative cursor-pointer rounded-xl border-2 p-4 transition-all duration-200 ${
                                selected
                                    ? 'border-[var(--violet)] bg-[var(--violet-50)] shadow-sm'
                                    : 'border-gray-200 bg-white hover:border-[var(--violet-200)] hover:bg-[var(--violet-50)]/40'
                            } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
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
                            <div className="flex items-start gap-3">
                                <span
                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
                                        selected
                                            ? 'bg-[var(--violet)] text-white'
                                            : 'bg-gray-100 text-gray-500'
                                    }`}
                                >
                                    <Icon className="h-5 w-5" aria-hidden />
                                </span>
                                <div className="min-w-0 flex-1 pr-6">
                                    <span className="block text-sm font-semibold text-[var(--violet)]">
                                        {copy.label}
                                    </span>
                                    <span className="mt-1.5 block text-xs leading-relaxed text-gray-600">
                                        {copy.description}
                                    </span>
                                </div>
                            </div>
                            {selected ? (
                                <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--violet)] text-white">
                                    <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
                                </span>
                            ) : null}
                        </label>
                    );
                })}
            </div>
        </fieldset>
    );
}

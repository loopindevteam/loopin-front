'use client';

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

const ROLE_OPTIONS = [STAFF_ROLE_OPERATIVO, STAFF_ROLE_ENCARGADO] as const;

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
                {ROLE_OPTIONS.map((role) => {
                    const copy = STAFF_ROLE_COPY[role];
                    const selected = value === role;

                    return (
                        <label
                            key={role}
                            className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                                selected
                                    ? 'border-[var(--violet)] bg-[var(--violet-50)]'
                                    : 'border-gray-200 bg-white hover:border-[var(--violet-200)]'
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
                            <span className="block text-sm font-semibold text-[var(--violet)]">
                                {copy.label}
                            </span>
                            <span className="mt-2 block text-xs leading-relaxed text-gray-600">
                                {copy.description}
                            </span>
                        </label>
                    );
                })}
            </div>
        </fieldset>
    );
}

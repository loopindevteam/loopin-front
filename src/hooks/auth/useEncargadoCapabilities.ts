'use client';

import { useMemo } from 'react';
import {
    capabilitiesForRole,
    hasCapability,
    type AuthCapability,
} from '@/lib/auth/capabilities';
import { useAuthStore } from '@/stores/useAuthStore';
import type { AuthRole } from '@/types/auth';

export function useEncargadoCapabilities() {
    const role = useAuthStore((state) => state.getRole()) as AuthRole | undefined;

    const capabilities = useMemo(
        () => capabilitiesForRole(role),
        [role]
    );

    const can = (capability: AuthCapability) => hasCapability(role, capability);

    return {
        role,
        capabilities,
        canManageBusiness: can('manage_business'),
        canManagePublication: can('manage_publication'),
        canManageBilling: can('manage_billing'),
        canManageStaff: can('manage_staff'),
        canOperateBusiness: can('operate_business'),
        canViewCompliance: can('view_compliance'),
        hasCapability: can,
    };
}

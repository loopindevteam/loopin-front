import type { AuthRole } from '@/types/auth';

export type AuthCapability =
    | 'access_business_panel'
    | 'operate_business'
    | 'view_compliance'
    | 'manage_billing'
    | 'manage_staff'
    | 'manage_business'
    | 'manage_publication'
    | 'moderate_publication'
    | 'refresh_billing_status';

const ROLE_CAPABILITIES: Record<AuthRole, readonly AuthCapability[]> = {
    cliente: [],
    encargado: [
        'access_business_panel',
        'operate_business',
        'view_compliance',
        'manage_billing',
        'manage_staff',
        'manage_business',
        'manage_publication',
    ],
    operativo: [
        'access_business_panel',
        'operate_business',
        'view_compliance',
    ],
    admin: [
        'moderate_publication',
        'refresh_billing_status',
    ],
};

export function hasCapability(
    role: AuthRole | undefined,
    capability: AuthCapability
): boolean {
    return role ? ROLE_CAPABILITIES[role].includes(capability) : false;
}

export function capabilitiesForRole(
    role: AuthRole | undefined
): readonly AuthCapability[] {
    return role ? ROLE_CAPABILITIES[role] : [];
}


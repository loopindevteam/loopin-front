import type { BusinessUserRole } from '@/types/domain/staff';

export const STAFF_ROLE_ENCARGADO = 2 satisfies BusinessUserRole;
export const STAFF_ROLE_OPERATIVO = 4 satisfies BusinessUserRole;

export const STAFF_PLAN_LIMIT_CODE = 'usuarios_staff_max' as const;
export const STAFF_PLAN_CTA_HREF = '/res/plan';

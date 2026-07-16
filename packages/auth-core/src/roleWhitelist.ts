import type { AuthRole } from '@loopin/api-contracts';

export type AppSurface = 'mobile' | 'web';

/**
 * Front-end role gate (temporary until backend enforces per surface).
 * - mobile: only end-user clients
 * - web: clients + branch managers (encargado)
 * admin / operativo are never allowed on these surfaces for now.
 */
export const APP_ROLE_WHITELIST = {
  mobile: ['cliente'],
  web: ['cliente', 'encargado'],
} as const satisfies Record<AppSurface, readonly AuthRole[]>;

export type WhitelistedRole<S extends AppSurface> = (typeof APP_ROLE_WHITELIST)[S][number];

export function getWhitelistedRoles(surface: AppSurface): readonly AuthRole[] {
  return APP_ROLE_WHITELIST[surface];
}

export function isRoleAllowed(surface: 'mobile', role: AuthRole | null | undefined): role is 'cliente';
export function isRoleAllowed(
  surface: 'web',
  role: AuthRole | null | undefined
): role is 'cliente' | 'encargado';
export function isRoleAllowed(surface: AppSurface, role: AuthRole | null | undefined): boolean;
export function isRoleAllowed(
  surface: AppSurface,
  role: AuthRole | null | undefined
): boolean {
  if (!role) return false;
  return (APP_ROLE_WHITELIST[surface] as readonly AuthRole[]).includes(role);
}

export function isClienteRole(role: AuthRole | null | undefined): role is 'cliente' {
  return role === 'cliente';
}

export function assertClienteRole(role: AuthRole | null | undefined): asserts role is 'cliente' {
  if (!isClienteRole(role)) {
    throw new Error('La app mobile inicial solo admite rol cliente');
  }
}

export function assertRoleAllowed(
  surface: AppSurface,
  role: AuthRole | null | undefined
): asserts role is WhitelistedRole<typeof surface> {
  if (!isRoleAllowed(surface, role)) {
    throw new Error(getRoleAccessDeniedMessage(surface, role));
  }
}

export function getRoleAccessDeniedMessage(
  surface: AppSurface,
  role?: AuthRole | null
): string {
  const allowed = APP_ROLE_WHITELIST[surface].join(', ');

  if (surface === 'mobile') {
    if (role === 'encargado' || role === 'admin' || role === 'operativo') {
      return 'Esta app mobile es solo para clientes. Para operar un negocio usá el panel web.';
    }
    return 'Tu cuenta no tiene rol cliente para usar esta app.';
  }

  if (role === 'admin' || role === 'operativo') {
    return `Tu rol (${role}) no está habilitado en esta app. Roles permitidos: ${allowed}.`;
  }

  return `Tu cuenta no tiene un rol permitido en web. Roles permitidos: ${allowed}.`;
}

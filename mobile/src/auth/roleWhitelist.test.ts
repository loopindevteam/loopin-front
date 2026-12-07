import { describe, expect, it } from 'vitest';
import {
  APP_ROLE_WHITELIST,
  getRoleAccessDeniedMessage,
  isRoleAllowed,
} from '@loopin/auth-core';

describe('APP_ROLE_WHITELIST', () => {
  it('allows cliente, encargado and operativo on mobile', () => {
    expect(APP_ROLE_WHITELIST.mobile).toEqual(['cliente', 'encargado', 'operativo']);
    expect(isRoleAllowed('mobile', 'cliente')).toBe(true);
    expect(isRoleAllowed('mobile', 'encargado')).toBe(true);
    expect(isRoleAllowed('mobile', 'operativo')).toBe(true);
    expect(isRoleAllowed('mobile', 'admin')).toBe(false);
    expect(isRoleAllowed('mobile', null)).toBe(false);
  });

  it('allows cliente and encargado on web', () => {
    expect(APP_ROLE_WHITELIST.web).toEqual(['cliente', 'encargado']);
    expect(isRoleAllowed('web', 'cliente')).toBe(true);
    expect(isRoleAllowed('web', 'encargado')).toBe(true);
    expect(isRoleAllowed('web', 'admin')).toBe(false);
    expect(isRoleAllowed('web', 'operativo')).toBe(false);
  });

  it('returns surface-specific denial copy', () => {
    expect(getRoleAccessDeniedMessage('mobile', 'admin')).toContain('administrador');
    expect(getRoleAccessDeniedMessage('web', 'admin')).toContain('admin');
  });
});

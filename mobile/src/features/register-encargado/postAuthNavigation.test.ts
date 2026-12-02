import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  clienteRegisterHref,
  encargadoRegisterHref,
  encargadoResumeForSetup,
  resolveEncargadoPostAuthHref,
  resolveRegisterRecoveryHref,
} from './postAuthNavigation';

const hasEncargadoRegisterIntent = vi.fn();
const clearEncargadoRegisterIntent = vi.fn();
const getEncargadoSetupStatus = vi.fn();

vi.mock('./encargadoRegisterIntent', () => ({
  hasEncargadoRegisterIntent: (...args: unknown[]) => hasEncargadoRegisterIntent(...args),
  clearEncargadoRegisterIntent: (...args: unknown[]) => clearEncargadoRegisterIntent(...args),
  setEncargadoRegisterIntent: vi.fn(),
}));

vi.mock('./encargadoSetup', () => ({
  getEncargadoSetupStatus: (...args: unknown[]) => getEncargadoSetupStatus(...args),
}));

vi.mock('@/api/client', () => ({
  createAuthApi: vi.fn(() => ({})),
  createBusinessStatusApi: vi.fn(() => ({})),
}));

vi.mock('@/auth/authService', () => ({
  getFirebaseIdToken: vi.fn(async () => 'token'),
}));

describe('postAuthNavigation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearEncargadoRegisterIntent.mockResolvedValue(undefined);
  });

  it('routes verify_email with encargado intent to register-comercio', async () => {
    hasEncargadoRegisterIntent.mockResolvedValue(true);

    await expect(resolveEncargadoPostAuthHref('verify_email')).resolves.toBe(
      encargadoRegisterHref('verify')
    );
  });

  it('routes verify_email without encargado intent to cliente register', async () => {
    hasEncargadoRegisterIntent.mockResolvedValue(false);

    await expect(resolveEncargadoPostAuthHref('verify_email')).resolves.toBe(
      clienteRegisterHref('verify')
    );
  });

  it('routes onboarding with encargado intent to manager step', async () => {
    hasEncargadoRegisterIntent.mockResolvedValue(true);

    await expect(resolveEncargadoPostAuthHref('onboarding')).resolves.toBe(
      encargadoRegisterHref('manager')
    );
  });

  it('routes onboarding without encargado intent to cliente profile', async () => {
    hasEncargadoRegisterIntent.mockResolvedValue(false);

    await expect(resolveEncargadoPostAuthHref('onboarding')).resolves.toBe(
      clienteRegisterHref('profile')
    );
  });

  it('routes encargado with manager_only setup to business step', async () => {
    hasEncargadoRegisterIntent.mockResolvedValue(false);
    getEncargadoSetupStatus.mockResolvedValue('manager_only');

    await expect(resolveEncargadoPostAuthHref('encargado')).resolves.toBe(
      encargadoRegisterHref('business')
    );
  });

  it('routes encargado with complete setup to dashboard and clears intent', async () => {
    hasEncargadoRegisterIntent.mockResolvedValue(true);
    getEncargadoSetupStatus.mockResolvedValue('complete');

    await expect(resolveEncargadoPostAuthHref('encargado')).resolves.toBe('/(encargado)/dashboard');
    expect(clearEncargadoRegisterIntent).toHaveBeenCalled();
  });

  it('routes encargado with none setup to manager step', async () => {
    getEncargadoSetupStatus.mockResolvedValue('none');

    await expect(resolveEncargadoPostAuthHref('encargado')).resolves.toBe(
      encargadoRegisterHref('manager')
    );
  });

  it('routes encargado with setup lookup failure to manager step', async () => {
    getEncargadoSetupStatus.mockRejectedValue(new Error('network'));

    await expect(resolveEncargadoPostAuthHref('encargado')).resolves.toBe(
      encargadoRegisterHref('manager')
    );
  });

  it('maps setup status to resume param', () => {
    expect(encargadoResumeForSetup('manager_only')).toBe('business');
    expect(encargadoResumeForSetup('none')).toBe('manager');
    expect(encargadoResumeForSetup('complete')).toBe('manager');
  });

  it('routes forbidden recovery with encargado intent to register-comercio', async () => {
    hasEncargadoRegisterIntent.mockResolvedValue(true);

    await expect(resolveRegisterRecoveryHref('register')).resolves.toBe(
      encargadoRegisterHref('manager')
    );
  });

  it('routes forbidden recovery with manager_only setup to business step', async () => {
    hasEncargadoRegisterIntent.mockResolvedValue(false);
    getEncargadoSetupStatus.mockResolvedValue('manager_only');

    await expect(resolveRegisterRecoveryHref('register')).resolves.toBe(
      encargadoRegisterHref('business')
    );
  });

  it('routes forbidden recovery with complete setup to dashboard', async () => {
    hasEncargadoRegisterIntent.mockResolvedValue(false);
    getEncargadoSetupStatus.mockResolvedValue('complete');

    await expect(resolveRegisterRecoveryHref('register')).resolves.toBe('/(encargado)/dashboard');
  });
});

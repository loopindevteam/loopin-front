import type { Router } from 'expo-router';
import { REACTIVATE_HREF } from '@/auth/routes';
import { createAuthApi, createBusinessStatusApi } from '@/api/client';
import { getFirebaseIdToken } from '@/auth/authService';
import type { SignInOutcome } from '@/auth/signInOutcome';
import {
  clearEncargadoRegisterIntent,
  hasEncargadoRegisterIntent,
} from './encargadoRegisterIntent';
import { getEncargadoSetupStatus, type EncargadoSetupStatus } from './encargadoSetup';

export type EncargadoPostAuthHref =
  | '/(auth)/register-comercio?resume=verify'
  | '/(auth)/register-comercio?resume=manager'
  | '/(auth)/register-comercio?resume=business'
  | '/(encargado)/dashboard'
  | '/(auth)/register?resume=profile'
  | '/(auth)/register?resume=verify'
  | '/(auth)/terminos'
  | typeof REACTIVATE_HREF
  | '/(auth)/forbidden'
  | null;

export type EncargadoRegisterResume = 'verify' | 'manager' | 'business';

const ENCARGADO_REGISTER_HREFS: Record<EncargadoRegisterResume, EncargadoPostAuthHref> = {
  verify: '/(auth)/register-comercio?resume=verify',
  manager: '/(auth)/register-comercio?resume=manager',
  business: '/(auth)/register-comercio?resume=business',
};

export function encargadoRegisterHref(resume: EncargadoRegisterResume): EncargadoPostAuthHref {
  return ENCARGADO_REGISTER_HREFS[resume];
}

export function clienteRegisterHref(
  resume: 'verify' | 'profile'
): EncargadoPostAuthHref {
  return resume === 'verify'
    ? '/(auth)/register?resume=verify'
    : '/(auth)/register?resume=profile';
}

export function encargadoResumeForSetup(
  setup: EncargadoSetupStatus
): EncargadoRegisterResume {
  if (setup === 'manager_only') return 'business';
  return 'manager';
}

async function readEncargadoSetupStatus(): Promise<EncargadoSetupStatus | null> {
  try {
    const authApi = createAuthApi(() => getFirebaseIdToken());
    const businessStatusApi = createBusinessStatusApi(() => getFirebaseIdToken());
    return await getEncargadoSetupStatus(authApi, businessStatusApi);
  } catch {
    return null;
  }
}

export async function resolveEncargadoPostAuthHref(
  outcome: SignInOutcome
): Promise<EncargadoPostAuthHref> {
  const encargadoIntent = await hasEncargadoRegisterIntent();

  if (outcome === 'verify_email') {
    if (encargadoIntent) return encargadoRegisterHref('verify');
    return clienteRegisterHref('verify');
  }

  if (outcome === 'onboarding') {
    if (encargadoIntent) return encargadoRegisterHref('manager');
    return clienteRegisterHref('profile');
  }

  if (outcome === 'inactive') return REACTIVATE_HREF;
  if (outcome === 'needs_tyc') return '/(auth)/terminos';
  if (outcome === 'forbidden') return '/(auth)/forbidden';

  if (outcome === 'encargado') {
    const setup = await readEncargadoSetupStatus();
    if (setup === 'manager_only') {
      return encargadoRegisterHref('business');
    }
    if (setup === 'none' || setup === null) {
      return encargadoRegisterHref('manager');
    }
    await clearEncargadoRegisterIntent();
    return '/(encargado)/dashboard';
  }

  return null;
}

export async function resolveRegisterRecoveryHref(
  action: 'verify_email' | 'register'
): Promise<EncargadoPostAuthHref> {
  const encargadoIntent = await hasEncargadoRegisterIntent();
  if (encargadoIntent) {
    return action === 'verify_email'
      ? encargadoRegisterHref('verify')
      : encargadoRegisterHref('manager');
  }

  const setup = await readEncargadoSetupStatus();
  if (setup === 'manager_only') {
    return encargadoRegisterHref('business');
  }
  if (setup === 'complete') {
    return '/(encargado)/dashboard';
  }

  return action === 'verify_email'
    ? clienteRegisterHref('verify')
    : clienteRegisterHref('profile');
}

export async function navigateAfterAuthOutcome(
  router: Router,
  outcome: SignInOutcome,
  fallbackClienteHome: '/(cliente)/(tabs)/home' = '/(cliente)/(tabs)/home'
) {
  if (outcome === 'cliente') {
    await clearEncargadoRegisterIntent();
    router.replace(fallbackClienteHome);
    return;
  }

  const href = await resolveEncargadoPostAuthHref(outcome);
  if (href) {
    router.replace(href as never);
  }
}

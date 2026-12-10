// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02, C-02, C-06, C-12).
import { getRoleAccessDeniedMessage, isAccountInactiveReason } from '@loopin/auth-core';

export type AuthRecoveryAction =
  | 'login'
  | 'register'
  | 'retry'
  | 'verify_email'
  | 'reactivate'
  | 'business_web'
  | 'support';

export type AuthIssueViewModel = {
  title: string;
  message: string;
  primaryAction: AuthRecoveryAction;
  secondaryAction?: AuthRecoveryAction;
};

export function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String(error.code)
      : null;

  switch (code) {
    case 'auth/user-not-found':
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      return 'Email o contraseña incorrectos.';
    case 'auth/invalid-email':
      return 'El formato del email no es válido.';
    case 'auth/network-request-failed':
      return 'No pudimos conectar con Firebase. Revisá tu internet.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Probá más tarde.';
    case 'auth/user-disabled':
      return 'Esta cuenta está deshabilitada.';
    case 'auth/google-sign-in-cancelled':
      return 'Inicio con Google cancelado.';
    case 'auth/google-oauth-not-configured':
      return 'Falta completar la configuración OAuth de Google.';
    case 'auth/google-development-build-required':
      return 'Google necesita un development build de Loopin; no funciona dentro de Expo Go.';
    case 'auth/google-token-missing':
      return 'Google no devolvió una credencial válida. Intentá nuevamente.';
    default:
      return error instanceof Error ? error.message : 'No pudimos completar la acción.';
  }
}

export function mapPasswordResetError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String(error.code)
      : null;

  switch (code) {
    case 'auth/invalid-email':
      return 'Ingresá un email válido.';
    case 'auth/user-not-found':
      return 'Si el email existe en Loopin, vas a recibir instrucciones para recuperar la cuenta.';
    case 'auth/network-request-failed':
      return 'Necesitás conexión para pedir la recuperación.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Probá más tarde.';
    default:
      return error instanceof Error ? error.message : 'No pudimos enviar el email de recuperación.';
  }
}

export function mapAuthIssue(reason: string | null | undefined): AuthIssueViewModel {
  const normalized = (reason ?? '').toLowerCase();

  if (isAccountInactiveReason(reason)) {
    return {
      title: 'Cuenta desactivada',
      message:
        'Tu cuenta está dada de baja. Podés reactivarla para recuperar tu perfil, tarjetas y cupones.',
      primaryAction: 'reactivate',
      secondaryAction: 'login',
    };
  }

  if (normalized.includes('correo') && normalized.includes('verificado')) {
    return {
      title: 'Email pendiente de verificación',
      message:
        'Abrí el link que te mandamos por correo y después reintentá. Sin email verificado no podemos continuar con el registro.',
      primaryAction: 'verify_email',
      secondaryAction: 'login',
    };
  }

  if (
    normalized.includes('completá tu registro') ||
    normalized.includes('completa tu registro') ||
    normalized.includes('completá tu perfil') ||
    normalized.includes('completa tu perfil') ||
    normalized.includes('usuario no encontrado')
  ) {
    return {
      title: 'Registro incompleto',
      message:
        'Tu cuenta ya existe en Firebase, pero falta completar el registro en Loopin. Podés retomarlo sin volver a crear la cuenta.',
      primaryAction: 'register',
      secondaryAction: 'login',
    };
  }

  if (
    normalized.includes('no tiene rol cliente') ||
    normalized.includes('solo para clientes') ||
    normalized.includes('panel web') ||
    normalized.includes('negocio') ||
    normalized.includes('encargado')
  ) {
    return {
      title: 'Cuenta no habilitada en mobile',
      message: getRoleAccessDeniedMessage('mobile', 'encargado'),
      primaryAction: 'business_web',
      secondaryAction: 'login',
    };
  }

  if (normalized.includes('expir')) {
    return {
      title: 'Sesión expirada',
      message: 'Tu sesión venció. Volvé a iniciar sesión para continuar.',
      primaryAction: 'login',
    };
  }

  return {
    title: 'Acceso no disponible',
    message: reason ?? 'No pudimos validar tu acceso cliente. Podés reintentar o volver al login.',
    primaryAction: 'retry',
    secondaryAction: 'login',
  };
}

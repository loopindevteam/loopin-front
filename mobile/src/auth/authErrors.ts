export type AuthRecoveryAction =
  | 'login'
  | 'register'
  | 'retry'
  | 'verify_email'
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

  if (normalized.includes('correo') && normalized.includes('verificado')) {
    return {
      title: 'Email pendiente de verificación',
      message: 'Abrí el link que te mandamos por correo y después reintentá. Sin email verificado, la API no habilita el perfil cliente.',
      primaryAction: 'retry',
      secondaryAction: 'login',
    };
  }

  if (normalized.includes('no tiene rol cliente') || normalized.includes('no tiene acceso')) {
    return {
      title: 'Cuenta sin perfil cliente',
      message: 'Tu sesión existe en Firebase, pero FastAPI todavía no encuentra un perfil cliente habilitado para esta app.',
      primaryAction: 'register',
      secondaryAction: 'retry',
    };
  }

  if (normalized.includes('negocio') || normalized.includes('encargado')) {
    return {
      title: 'Cuenta de negocio',
      message: 'Esta app mobile inicial está pensada para clientes. Para operar un negocio, seguí usando el panel web.',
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

// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (B-03).
/**
 * Mensajes para el usuario de los errores de Firebase Auth, por `error.code`.
 * Lo usan la web y mobile: ningún flujo arma su propio texto ni compara el
 * mensaje en inglés de Firebase.
 */

/** Operación de Firebase Auth que falló: define el texto por defecto. */
export type FirebaseAuthFlow =
  | 'login'
  | 'google'
  | 'createAccount'
  | 'passwordResetRequest'
  | 'passwordResetConfirm'
  | 'verifyEmail'
  | 'resendVerification'
  /** Validar una sesión ya iniciada (refrescar el token, mobile). */
  | 'session';

const DEFAULT_MESSAGES: Record<FirebaseAuthFlow, string> = {
  login: 'No pudimos iniciar sesión. Intentá de nuevo en unos minutos.',
  google: 'No pudimos iniciar sesión con Google. Intentá de nuevo en unos minutos.',
  createAccount: 'No pudimos crear tu cuenta. Intentá de nuevo en unos minutos.',
  passwordResetRequest: 'No pudimos enviarte el enlace. Intentá de nuevo en unos minutos.',
  passwordResetConfirm: 'No pudimos cambiar tu contraseña. Intentá de nuevo en unos minutos.',
  verifyEmail: 'No pudimos verificar tu email. Intentá de nuevo en unos minutos.',
  resendVerification:
    'No pudimos reenviarte el email de verificación. Intentá de nuevo en unos minutos.',
  session: 'No pudimos validar tu sesión. Intentá de nuevo en unos minutos.',
};

const NETWORK = 'No pudimos conectarnos. Revisá tu conexión a internet e intentá de nuevo.';
const TOO_MANY = 'Hiciste demasiados intentos seguidos. Esperá unos minutos y volvé a intentar.';
const CONFIGURATION =
  'No pudimos completar la operación por un problema de configuración. Escribinos para que lo revisemos.';
const SESSION_EXPIRED = 'Tu sesión venció. Iniciá sesión de nuevo.';

/** Mensajes que valen para cualquier flujo. */
const COMMON_MESSAGES: Record<string, string> = {
  'auth/network-request-failed': NETWORK,
  'auth/timeout': NETWORK,
  'auth/too-many-requests': TOO_MANY,
  'auth/invalid-email': 'El email no tiene un formato válido. Revisalo y volvé a intentar.',
  'auth/missing-email': 'Ingresá tu email.',
  'auth/user-disabled':
    'Esta cuenta está deshabilitada. Si sos parte del equipo de un comercio, pedile al encargado que la reactive.',
  'auth/user-token-expired': SESSION_EXPIRED,
  'auth/requires-recent-login': SESSION_EXPIRED,
  'auth/weak-password': 'La contraseña es muy débil. Usá al menos 6 caracteres.',
  'auth/quota-exceeded': 'Alcanzamos el límite de envíos por ahora. Intentá de nuevo en un rato.',
  'auth/operation-not-allowed': CONFIGURATION,
  'auth/unauthorized-domain': CONFIGURATION,
  'auth/unauthorized-continue-uri': CONFIGURATION,
  'auth/invalid-continue-uri': CONFIGURATION,
  'auth/missing-continue-uri': CONFIGURATION,
  'auth/invalid-api-key': CONFIGURATION,
  'auth/app-not-authorized': CONFIGURATION,
};

// "No existe" y "contraseña incorrecta" dan el mismo texto: distinguirlos
// revela si un email tiene cuenta en Loopin.
const INVALID_CREDENTIALS = 'El email o la contraseña no son correctos.';

const FLOW_MESSAGES: Partial<Record<FirebaseAuthFlow, Record<string, string>>> = {
  login: {
    'auth/invalid-credential': INVALID_CREDENTIALS,
    'auth/invalid-login-credentials': INVALID_CREDENTIALS,
    'auth/wrong-password': INVALID_CREDENTIALS,
    'auth/user-not-found': INVALID_CREDENTIALS,
    'auth/missing-password': 'Ingresá tu contraseña.',
  },
  google: {
    'auth/popup-closed-by-user':
      'Cerraste la ventana de Google antes de terminar. Volvé a intentar para iniciar sesión.',
    'auth/cancelled-popup-request':
      'Cerraste la ventana de Google antes de terminar. Volvé a intentar para iniciar sesión.',
    'auth/user-cancelled': 'Cancelaste el inicio de sesión con Google.',
    'auth/popup-blocked':
      'El navegador bloqueó la ventana de Google. Permití las ventanas emergentes para este sitio y volvé a intentar.',
    'auth/account-exists-with-different-credential':
      'Ya tenés una cuenta con este email. Iniciá sesión con tu email y contraseña.',
  },
  createAccount: {
    'auth/email-already-in-use':
      'Ya hay una cuenta con este email. Si es tuya, iniciá sesión o recuperá tu contraseña.',
  },
  passwordResetConfirm: {
    'auth/expired-action-code': 'El enlace para cambiar la contraseña venció. Pedí uno nuevo.',
    'auth/invalid-action-code':
      'El enlace para cambiar la contraseña no es válido o ya se usó. Pedí uno nuevo.',
    'auth/user-not-found': 'La cuenta de este enlace ya no existe. Pedí un enlace nuevo.',
  },
  verifyEmail: {
    'auth/expired-action-code':
      'El enlace de verificación venció. Iniciá sesión y te mandamos uno nuevo.',
    'auth/invalid-action-code':
      'El enlace de verificación no es válido o ya se usó. Iniciá sesión: si tu email sigue sin verificar, te mandamos uno nuevo.',
    'auth/user-not-found': 'La cuenta de este enlace ya no existe.',
  },
  resendVerification: {
    'auth/too-many-requests':
      'Ya te mandamos varios emails seguidos. Esperá unos minutos antes de pedir otro.',
  },
  session: {
    'auth/user-not-found': SESSION_EXPIRED,
  },
  passwordResetRequest: {
    'auth/too-many-requests':
      'Ya pediste varios enlaces seguidos. Esperá unos minutos antes de pedir otro.',
  },
};

function asRecord(error: unknown): Record<string, unknown> | null {
  return error && typeof error === 'object' ? (error as Record<string, unknown>) : null;
}

/** Código de Firebase Auth (`auth/...`) del error, si lo trae. */
export function firebaseAuthErrorCode(error: unknown): string | null {
  const code = asRecord(error)?.code;
  return typeof code === 'string' && code.startsWith('auth/') ? code : null;
}

/**
 * Texto de un error de la blocking function `beforeSignIn`. Firebase la
 * informa como `auth/internal-error` y el motivo va en el mensaje o en
 * `customData`, así que es el único caso que se reconoce por texto.
 */
function blockingFunctionHaystack(error: unknown): string {
  const record = asRecord(error);
  if (!record) return '';
  let customData = '';
  try {
    customData = record.customData ? JSON.stringify(record.customData) : '';
  } catch {
    customData = '';
  }
  return [record.code, record.message, customData]
    .filter((part) => typeof part === 'string')
    .join(' ');
}

/** `true` si la blocking function `beforeSignIn` cortó el inicio de sesión. */
export function isBlockingFunctionError(error: unknown): boolean {
  const haystack = blockingFunctionHaystack(error);
  return (
    haystack.includes('BLOCKING_FUNCTION_ERROR_RESPONSE') ||
    haystack.includes('EMAIL_NOT_VERIFIED')
  );
}

/** `true` si `beforeSignIn` cortó el inicio de sesión por el email sin verificar. */
export function isEmailNotVerifiedBlockingError(error: unknown): boolean {
  return blockingFunctionHaystack(error).includes('EMAIL_NOT_VERIFIED');
}

export const EMAIL_NOT_VERIFIED_MESSAGE =
  'Tu email todavía no está verificado. Abrí el enlace que te mandamos por email y volvé a iniciar sesión.';

/** `true` si el enlace de email (verificación o cambio de contraseña) venció o ya se usó. */
export function isExpiredActionCodeError(error: unknown): boolean {
  const code = firebaseAuthErrorCode(error);
  return code === 'auth/expired-action-code' || code === 'auth/invalid-action-code';
}

/**
 * `true` si reintentar con el mismo enlace no sirve: venció, ya se usó o la
 * cuenta ya no existe. Hay que pedir uno nuevo (o volver al login).
 */
export function isUnusableActionLinkError(error: unknown): boolean {
  return isExpiredActionCodeError(error) || firebaseAuthErrorCode(error) === 'auth/user-not-found';
}

/**
 * Mensaje para el usuario de un error de Firebase Auth en `flow`. Un error
 * sin código de Firebase (o con uno desconocido) da el texto por defecto del
 * flujo: los errores propios de Loopin se resuelven antes de llamar acá.
 */
export function firebaseAuthErrorMessage(error: unknown, flow: FirebaseAuthFlow): string {
  if (flow === 'login' && isEmailNotVerifiedBlockingError(error)) return EMAIL_NOT_VERIFIED_MESSAGE;
  const code = firebaseAuthErrorCode(error);
  if (!code) return DEFAULT_MESSAGES[flow];
  return FLOW_MESSAGES[flow]?.[code] ?? COMMON_MESSAGES[code] ?? DEFAULT_MESSAGES[flow];
}

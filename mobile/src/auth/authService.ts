// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-06).
import {
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  deleteUser,
  GoogleAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithCredential,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { getFirebaseAuth } from './firebase';
import { env } from '@/config/env';

export type FirebaseAuthListener = (user: User | null) => void;

export function subscribeToFirebaseAuth(listener: FirebaseAuthListener) {
  return onAuthStateChanged(getFirebaseAuth(), listener);
}

export async function signInWithEmail(email: string, password: string) {
  const credentials = await signInWithEmailAndPassword(
    getFirebaseAuth(),
    email.trim(),
    password
  );

  return credentials.user;
}

export async function signInWithGoogle() {
  if (!env.google.webClientId) {
    throw authError('auth/google-oauth-not-configured', 'Falta configurar el Client ID web de Google.');
  }

  try {
    const google = await import('@react-native-google-signin/google-signin');
    google.GoogleSignin.configure({
      webClientId: env.google.webClientId,
      iosClientId: env.google.iosClientId,
      offlineAccess: false,
      scopes: ['email', 'profile'],
    });

    await google.GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const response = await google.GoogleSignin.signIn();
    if (google.isCancelledResponse(response)) {
      throw authError('auth/google-sign-in-cancelled', 'Inicio con Google cancelado.');
    }

    const idToken = response.data.idToken;
    if (!idToken) {
      throw authError('auth/google-token-missing', 'Google no devolvió una credencial válida.');
    }

    const credential = GoogleAuthProvider.credential(idToken);
    const result = await signInWithCredential(getFirebaseAuth(), credential);
    return result.user;
  } catch (error) {
    if (isKnownGoogleAuthError(error)) throw error;
    const message = error instanceof Error ? error.message : '';
    if (message.includes('RNGoogleSignin') || message.includes('TurboModule')) {
      throw authError('auth/google-development-build-required', 'El login con Google requiere abrir Loopin con un development build, no con Expo Go.');
    }
    throw error;
  }
}

function authError(code: string, message: string) {
  return Object.assign(new Error(message), { code });
}

function isKnownGoogleAuthError(error: unknown) {
  return typeof error === 'object' && error !== null && 'code' in error && String(error.code).startsWith('auth/google-');
}

export async function createFirebaseEmailAccount(email: string, password: string) {
  const credentials = await createUserWithEmailAndPassword(
    getFirebaseAuth(),
    email.trim(),
    password
  );

  return credentials.user;
}

export async function sendFirebaseEmailVerification(user: User) {
  await sendEmailVerification(user);
}

export async function sendFirebasePasswordReset(email: string) {
  await sendPasswordResetEmail(getFirebaseAuth(), email.trim());
}

export async function reloadFirebaseUser(user: User) {
  await reload(user);
}

export async function deleteCurrentFirebaseUser() {
  const user = getCurrentFirebaseUser();
  if (!user) return;
  await deleteUser(user);
}

export async function signOutFirebaseUser() {
  await firebaseSignOut(getFirebaseAuth());
}

export function getCurrentFirebaseUser() {
  return getFirebaseAuth().currentUser;
}

export async function getFirebaseIdToken(forceRefresh = false) {
  return getCurrentFirebaseUser()?.getIdToken(forceRefresh) ?? null;
}

/** Reautentica con email/password para operaciones sensibles (reactivar cuenta). */
export async function reauthenticateWithEmailPassword(password: string) {
  const user = getCurrentFirebaseUser();
  if (!user?.email) {
    throw authError('auth/no-current-user', 'No hay una sesión activa para reautenticar.');
  }

  const credential = EmailAuthProvider.credential(user.email, password);
  await reauthenticateWithCredential(user, credential);
  await user.getIdToken(true);
  return user;
}

/** Reautentica con Google para obtener un auth_time reciente. */
export async function reauthenticateWithGoogle() {
  if (!env.google.webClientId) {
    throw authError('auth/google-oauth-not-configured', 'Falta configurar el Client ID web de Google.');
  }

  const user = getCurrentFirebaseUser();
  if (!user) {
    throw authError('auth/no-current-user', 'No hay una sesión activa para reautenticar.');
  }

  try {
    const google = await import('@react-native-google-signin/google-signin');
    google.GoogleSignin.configure({
      webClientId: env.google.webClientId,
      iosClientId: env.google.iosClientId,
      offlineAccess: false,
      scopes: ['email', 'profile'],
    });

    await google.GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const response = await google.GoogleSignin.signIn();
    if (google.isCancelledResponse(response)) {
      throw authError('auth/google-sign-in-cancelled', 'Inicio con Google cancelado.');
    }

    const idToken = response.data.idToken;
    if (!idToken) {
      throw authError('auth/google-token-missing', 'Google no devolvió una credencial válida.');
    }

    const credential = GoogleAuthProvider.credential(idToken);
    await reauthenticateWithCredential(user, credential);
    await user.getIdToken(true);
    return user;
  } catch (error) {
    if (isKnownGoogleAuthError(error)) throw error;
    const message = error instanceof Error ? error.message : '';
    if (message.includes('RNGoogleSignin') || message.includes('TurboModule')) {
      throw authError(
        'auth/google-development-build-required',
        'El login con Google requiere abrir Loopin con un development build, no con Expo Go.'
      );
    }
    throw error;
  }
}

export function getFirebaseAuthProviderIds(user: User | null = getCurrentFirebaseUser()) {
  return (user?.providerData ?? []).map((provider) => provider.providerId);
}

export function hasPasswordProvider(user: User | null = getCurrentFirebaseUser()) {
  return getFirebaseAuthProviderIds(user).includes('password');
}

export function hasGoogleProvider(user: User | null = getCurrentFirebaseUser()) {
  return getFirebaseAuthProviderIds(user).includes('google.com');
}

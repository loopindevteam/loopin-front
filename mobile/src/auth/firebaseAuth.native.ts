import type { FirebaseApp } from 'firebase/app';
import { getAuth, initializeAuth, type Auth } from 'firebase/auth';
import { getNativeAuthPersistence } from './nativeAuthPersistence';

export function createFirebaseAuth(app: FirebaseApp): Auth {
  try {
    return initializeAuth(app, {
      persistence: getNativeAuthPersistence(),
    });
  } catch (error) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String(error.code)
        : null;

    if (code === 'auth/already-initialized') {
      return getAuth(app);
    }

    throw error;
  }
}

import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import { env } from '@/config/env';
import { createFirebaseAuth } from './firebaseAuth';

let authInstance: Auth | null = null;

export function isFirebaseConfigComplete() {
  const config = env.firebase;

  return Boolean(
    config.apiKey &&
      config.authDomain &&
      config.projectId &&
      config.storageBucket &&
      config.messagingSenderId &&
      config.appId
  );
}

export function getFirebaseConfigError() {
  if (isFirebaseConfigComplete()) return null;

  return 'Falta configurar Firebase en las variables EXPO_PUBLIC_FIREBASE_*';
}

export function getFirebaseApp(): FirebaseApp {
  const configError = getFirebaseConfigError();
  if (configError) {
    throw new Error(configError);
  }

  if (getApps().length > 0) {
    return getApp();
  }

  return initializeApp({
    apiKey: env.firebase.apiKey,
    authDomain: env.firebase.authDomain,
    projectId: env.firebase.projectId,
    storageBucket: env.firebase.storageBucket,
    messagingSenderId: env.firebase.messagingSenderId,
    appId: env.firebase.appId,
  });
}

export function getFirebaseAuth(): Auth {
  if (authInstance) return authInstance;

  const app = getFirebaseApp();
  authInstance = createFirebaseAuth(app);
  return authInstance;
}

/** @internal Test hook — reset singleton between unit tests. */
export function resetFirebaseAuthForTests() {
  authInstance = null;
}

import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getReactNativePersistence,
  initializeAuth,
  type Auth,
} from '@firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { env } from '@/config/env';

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

  // `initializeAuth` (no `getAuth`) para que la sesión persista entre
  // reinicios de la app vía AsyncStorage — con `getAuth` a secas, Firebase
  // Auth queda en memoria únicamente en React Native y se pierde la sesión
  // cada vez que se cierra la app.
  authInstance = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
  return authInstance;
}

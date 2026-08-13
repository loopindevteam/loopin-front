import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User,
} from '@firebase/auth';
import { getFirebaseAuth } from './firebase';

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

export async function signOutFirebaseUser() {
  await firebaseSignOut(getFirebaseAuth());
}

export function getCurrentFirebaseUser() {
  return getFirebaseAuth().currentUser;
}

export async function getFirebaseIdToken(forceRefresh = false) {
  return getCurrentFirebaseUser()?.getIdToken(forceRefresh) ?? null;
}

import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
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

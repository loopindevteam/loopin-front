import type { Persistence } from 'firebase/auth';

export function getNativeAuthPersistence(): Persistence {
  throw new Error('Native auth persistence is only available on iOS and Android.');
}

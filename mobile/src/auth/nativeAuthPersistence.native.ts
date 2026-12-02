import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Persistence } from 'firebase/auth';

export function getNativeAuthPersistence(): Persistence {
  const { getReactNativePersistence } = require('@firebase/auth/dist/rn/index.js') as {
    getReactNativePersistence: (storage: typeof AsyncStorage) => Persistence;
  };

  return getReactNativePersistence(AsyncStorage);
}

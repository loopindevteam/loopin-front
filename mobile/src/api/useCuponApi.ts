import { useMemo } from 'react';
import { createCuponApi } from '@/api/client';
import { getFirebaseIdToken } from '@/auth/authService';

export function useCuponApi() {
  return useMemo(() => createCuponApi(() => getFirebaseIdToken()), []);
}

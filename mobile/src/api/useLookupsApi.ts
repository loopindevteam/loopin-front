import { useMemo } from 'react';
import { createLookupsApi } from '@/api/client';
import { getFirebaseIdToken } from '@/auth/authService';

export function useLookupsApi() {
  return useMemo(() => createLookupsApi(() => getFirebaseIdToken()), []);
}

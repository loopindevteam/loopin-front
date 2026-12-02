import { useMemo } from 'react';
import { createAuthApi } from '@/api/client';
import { getFirebaseIdToken } from '@/auth/authService';

export function useAuthApi() {
  return useMemo(() => createAuthApi(() => getFirebaseIdToken()), []);
}

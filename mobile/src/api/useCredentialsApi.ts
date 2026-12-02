import { useMemo } from 'react';
import { createCredentialsApi } from '@/api/client';
import { getFirebaseIdToken } from '@/auth/authService';

export function useCredentialsApi() {
  return useMemo(() => createCredentialsApi(() => getFirebaseIdToken()), []);
}

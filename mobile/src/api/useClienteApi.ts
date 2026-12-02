import { useMemo } from 'react';
import { createClienteApi } from '@/api/client';
import { getFirebaseIdToken } from '@/auth/authService';

export function useClienteApi() {
  return useMemo(() => createClienteApi(() => getFirebaseIdToken()), []);
}

import { useMemo } from 'react';
import { createEncargadoClienteApi } from '@/api/client';
import { getFirebaseIdToken } from '@/auth/authService';

export function useEncargadoClienteApi() {
  return useMemo(() => createEncargadoClienteApi(() => getFirebaseIdToken()), []);
}

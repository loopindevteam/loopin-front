import { useMemo } from 'react';
import { createEncargadoRegisterApi } from '@/api/client';
import { getFirebaseIdToken } from '@/auth/authService';

export function useEncargadoRegisterApi() {
  return useMemo(() => createEncargadoRegisterApi(() => getFirebaseIdToken()), []);
}

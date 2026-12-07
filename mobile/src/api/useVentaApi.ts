import { useMemo } from 'react';
import { createVentaApi } from '@/api/client';
import { getFirebaseIdToken } from '@/auth/authService';

export function useVentaApi() {
  return useMemo(() => createVentaApi(() => getFirebaseIdToken()), []);
}

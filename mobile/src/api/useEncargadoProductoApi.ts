import { useMemo } from 'react';
import { createEncargadoProductoApi } from '@/api/client';
import { getFirebaseIdToken } from '@/auth/authService';

export function useEncargadoProductoApi() {
  return useMemo(() => createEncargadoProductoApi(() => getFirebaseIdToken()), []);
}

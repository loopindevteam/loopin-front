import { useMemo } from 'react';
import { createCanjeApi } from '@/api/client';
import { getFirebaseIdToken } from '@/auth/authService';

export function useCanjeApi() {
  return useMemo(() => createCanjeApi(() => getFirebaseIdToken()), []);
}

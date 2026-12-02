import { useMemo } from 'react';
import { createCommerceApi } from '@/api/client';
import { getFirebaseIdToken } from '@/auth/authService';

export function useCommerceApi() {
  return useMemo(() => createCommerceApi(() => getFirebaseIdToken()), []);
}

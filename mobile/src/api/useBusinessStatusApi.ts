import { useMemo } from 'react';
import { createBusinessStatusApi } from '@/api/client';
import { getFirebaseIdToken } from '@/auth/authService';

export function useBusinessStatusApi() {
  return useMemo(() => createBusinessStatusApi(() => getFirebaseIdToken()), []);
}

import { useMemo } from 'react';
import { createHistoryApi } from '@/api/client';
import { getFirebaseIdToken } from '@/auth/authService';

export function useHistoryApi() {
  return useMemo(() => createHistoryApi(() => getFirebaseIdToken()), []);
}

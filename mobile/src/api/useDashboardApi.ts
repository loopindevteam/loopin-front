import { useMemo } from 'react';
import { createDashboardApi } from '@/api/client';
import { getFirebaseIdToken } from '@/auth/authService';

export function useDashboardApi() {
  return useMemo(() => createDashboardApi(() => getFirebaseIdToken()), []);
}

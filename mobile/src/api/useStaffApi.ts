import { useMemo } from 'react';
import { createStaffApi } from '@/api/client';
import { getFirebaseIdToken } from '@/auth/authService';

export function useStaffApi() {
  return useMemo(() => createStaffApi(() => getFirebaseIdToken()), []);
}

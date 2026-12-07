import { useMemo } from 'react';
import { createPublicationApi, type MobileTokenProvider } from '@/api/client';
import { getFirebaseIdToken } from '@/auth/authService';

const getToken: MobileTokenProvider = () => getFirebaseIdToken();

export function usePublicationApi() {
  return useMemo(() => createPublicationApi(getToken), []);
}

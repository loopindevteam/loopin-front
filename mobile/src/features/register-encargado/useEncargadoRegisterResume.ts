import { useEffect } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { getCurrentFirebaseUser } from '@/auth/authService';

type EncargadoRegisterResumeParams = {
  resume?: string | string[];
};

export function useEncargadoRegisterResume({
  onResumeManager,
  onResumeVerify,
  onResumeBusiness,
}: {
  onResumeManager: (email: string) => void;
  onResumeVerify: (email: string) => void;
  onResumeBusiness?: (email: string) => void;
}) {
  const params = useLocalSearchParams<EncargadoRegisterResumeParams>();
  const resumeParam = Array.isArray(params.resume) ? params.resume[0] : params.resume;

  useEffect(() => {
    const firebaseUser = getCurrentFirebaseUser();
    if (!firebaseUser) return;

    const email = firebaseUser.email ?? '';

    if (resumeParam === 'business' && firebaseUser.emailVerified) {
      onResumeBusiness?.(email);
      return;
    }

    if (resumeParam === 'manager' && firebaseUser.emailVerified) {
      onResumeManager(email);
      return;
    }

    if (resumeParam === 'verify') {
      onResumeVerify(email);
      return;
    }

    if (!resumeParam) {
      if (firebaseUser.emailVerified) {
        onResumeManager(email);
      } else {
        onResumeVerify(email);
      }
    }
  }, [onResumeBusiness, onResumeManager, onResumeVerify, resumeParam]);
}

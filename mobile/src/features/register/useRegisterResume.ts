import { useEffect } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { getCurrentFirebaseUser } from '@/auth/authService';

type RegisterResumeParams = {
  resume?: string | string[];
};

export function useRegisterResume({
  onResumeProfile,
  onResumeVerify,
}: {
  onResumeProfile: (email: string) => void;
  onResumeVerify: (email: string) => void;
}) {
  const params = useLocalSearchParams<RegisterResumeParams>();
  const resumeParam = Array.isArray(params.resume) ? params.resume[0] : params.resume;

  useEffect(() => {
    const firebaseUser = getCurrentFirebaseUser();
    if (!firebaseUser) return;

    const email = firebaseUser.email ?? '';

    if (resumeParam === 'profile' && firebaseUser.emailVerified) {
      onResumeProfile(email);
      return;
    }

    if (resumeParam === 'verify') {
      onResumeVerify(email);
      return;
    }

    if (!resumeParam) {
      if (firebaseUser.emailVerified) {
        onResumeProfile(email);
      } else {
        onResumeVerify(email);
      }
    }
  }, [onResumeProfile, onResumeVerify, resumeParam]);
}
